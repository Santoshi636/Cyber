
const express = require("express");
const multer = require("multer");
const { isIP } = require("node:net");

const SecurityLog = require("../models/SecurityLog");
const authMiddleware = require("../middleware/authMiddleware");
const { analyzeLogs } = require("../services/aiService");

const router = express.Router();

router.use(authMiddleware);

const allowedSeverities = ["low", "medium", "high", "critical"];
const allowedProtocols = ["TCP", "UDP"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype !== "application/json" &&
      !file.originalname.toLowerCase().endsWith(".json")
    ) {
      return cb(new Error("Only JSON files are allowed."));
    }

    cb(null, true);
  }
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a JSON file."
      });
    }

    const jsonData = JSON.parse(
      req.file.buffer.toString("utf8")
    );

    if (!jsonData || !Array.isArray(jsonData.logs)) {
      return res.status(400).json({
        success: false,
        message: "JSON file must contain a logs array."
      });
    }

    if (jsonData.logs.length === 0) {
      return res.status(400).json({
        success: false,
        message: "The logs array cannot be empty."
      });
    }

    const requiredFields = [
      "login_attempts",
      "failed_logins",
      "bytes_sent",
      "port"
    ];

    // Validate every uploaded log
    for (const [index, log] of jsonData.logs.entries()) {
      if (!log || typeof log !== "object" || Array.isArray(log)) {
        return res.status(400).json({
          success: false,
          message: `Invalid log object at index ${index}.`
        });
      }

      for (const field of requiredFields) {
        if (
          typeof log[field] !== "number" ||
          !Number.isFinite(log[field]) ||
          log[field] < 0
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid or missing ${field} in log ${index + 1}.`
          });
        }
      }

      if (
        !Number.isInteger(log.port) ||
        log.port < 1 ||
        log.port > 65535
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid port in log ${index + 1}.`
        });
      }

      if (log.failed_logins > log.login_attempts) {
        return res.status(400).json({
          success: false,
          message: `Failed logins cannot exceed login attempts in log ${index + 1}.`
        });
      }

      const sourceIp = log.source_ip || log.sourceIp;

      if (typeof sourceIp !== "string" || !isIP(sourceIp.trim())) {
        return res.status(400).json({
          success: false,
          message: `Invalid or missing source IP in log ${index + 1}.`
        });
      }

      const destinationIp = log.destination_ip || log.destinationIp;

      if (
        destinationIp &&
        (typeof destinationIp !== "string" ||
          !isIP(destinationIp.trim()))
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid destination IP in log ${index + 1}.`
        });
      }

      if (
        log.protocol != null &&
        !allowedProtocols.includes(log.protocol.toUpperCase())
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid protocol in log ${index + 1}.`
        });
      }

      if (
        log.timestamp !== undefined &&
        Number.isNaN(new Date(log.timestamp).getTime())
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid timestamp in log ${index + 1}.`
        });
      }
    }

    // Attempt AI analysis, but don't stop the database save if it fails.
    let aiStatus = "success";
    let aiResponse = null;
    let aiError = null;

    try {
      aiResponse = await analyzeLogs(jsonData.logs);

      if (
        !aiResponse ||
        aiResponse.status !== "success" ||
        !Array.isArray(aiResponse.results)
      ) {
        throw new Error("AI service returned an unexpected response.");
      }
    } catch (error) {
      aiStatus = "failed";
      aiError = error.message;

      console.error("AI analysis failed:", aiError);
    }

    const aiResults = aiResponse?.results || [];

    // Convert uploaded logs into the MongoDB SecurityLog format.
    const logsToSave = jsonData.logs.map((log, index) => {
      const aiResult = aiResults[index];

      const suppliedSeverity = (
        aiResult?.severity ||
        log.severity ||
        "low"
      ).toLowerCase();

      const severity = allowedSeverities.includes(suppliedSeverity)
        ? suppliedSeverity
        : "low";

      const eventType =
        log.eventType ||
        log.event_type ||
        aiResult?.threat_type ||
        "Uploaded Security Event";

      const message =
        log.message ||
        aiResult?.explanation ||
        `Uploaded security event: ${eventType}`;

      return {
        eventId: log.event_id || log.eventId || null,
        sourceIp: (log.source_ip || log.sourceIp).trim(),

        destinationIp:
          (log.destination_ip || log.destinationIp)?.trim() || null,

        eventType,
        severity,
        message,

        timestamp: log.timestamp
          ? new Date(log.timestamp)
          : new Date(),

        userId: req.user.id,

        login_attempts: log.login_attempts,
        failed_logins: log.failed_logins,
        bytes_sent: log.bytes_sent,

        protocol: log.protocol
          ? log.protocol.toUpperCase()
          : null,

        port: log.port
      };
    });

    // Find event IDs that already exist for this user.
    const eventIds = logsToSave
    .map((log) => log.eventId)
    .filter(Boolean);

    const existingLogs = await SecurityLog.find({
    userId: req.user.id,
    eventId: { $in: eventIds }
    }).select("eventId");

    const existingEventIds = new Set(
    existingLogs.map((log) => log.eventId)
    );

    // Remove duplicates, including repeated IDs within this upload.
    const uniqueLogs = [];
    const uploadedEventIds = new Set();

    for (const log of logsToSave) {
    if (
        log.eventId &&
        !existingEventIds.has(log.eventId) &&
        !uploadedEventIds.has(log.eventId)
    ) {
        uniqueLogs.push(log);
        uploadedEventIds.add(log.eventId);
    }
    }

    // Save only new events.
    const savedLogs = uniqueLogs.length > 0
    ? await SecurityLog.insertMany(uniqueLogs)
    : [];

    const duplicateLogs = logsToSave.length - savedLogs.length;

    // Notify the authenticated user's dashboard.
    const io = req.app.get("io");

    if (io) {
      for (const log of savedLogs) {
        io.to(`user_${req.user.id}`).emit("newSecurityLog", {
          success: true,
          message: "New security log detected!",
          log
        });
      }
    }

    return res.status(200).json({
      success: true,
      message:
        aiStatus === "success"
          ? "Uploaded logs saved and analyzed successfully."
          : "Uploaded logs saved successfully, but AI analysis failed.",

      saved_logs: savedLogs.length,
      duplicate_logs: duplicateLogs,
      ai_status: aiStatus,
      ai_error: aiError,

      total_logs: aiResponse?.total_logs ?? 0,
      results: aiResults,
      attack_groups: aiResponse?.attack_groups ?? []
    });

  } catch (error) {
    if (error instanceof SyntaxError) {
      return res.status(400).json({
        success: false,
        message: "The uploaded file contains invalid JSON."
      });
    }

    console.error("Upload and save error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save uploaded security logs."
    });
  }
});

module.exports = router;
