import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import Login from "./Login";
import {
  LayoutDashboard,
  RadioTower,
  CloudUpload,
  Activity,
  ShieldAlert,
  Users,
  Settings,
} from "lucide-react";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [activeRole, setActiveRole] = useState("Analyst");
  const [currentUser, setCurrentUser] = useState(() => {
  const savedUser = localStorage.getItem("user");
  try {
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
});
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setActiveRole(user.role === "admin" ? "Admin" : "Analyst");
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
  }, []);

  const [uploadError, setUploadError] = useState("");
  const [uploadMessage, setUploadMessage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [backendAlerts, setBackendAlerts] = useState([]);
  const [aiResults, setAiResults] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const handleLogin = (role) => {
  const savedUser = localStorage.getItem("user");

  if (savedUser) {
    setCurrentUser(JSON.parse(savedUser));
  }

  setActiveRole(role);
  setActivePage("Overview");
  setSelectedFile(null);
  setIsAuthenticated(true);
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActivePage("Overview");
    setActiveRole("Analyst");
    setSelectedFile(null);
    setBackendAlerts([]);
  };

  // Fetch existing alerts from the backend.
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchBackendAlerts = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/logs", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          const formattedAlerts = data.logs.map((log) => ({
            event: log.eventType,
            source: log.sourceIp,
            severity:
              log.severity.charAt(0).toUpperCase() +
              log.severity.slice(1),
            time: new Date(log.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            explanation: log.message,
          }));

          setBackendAlerts(formattedAlerts);
        }
      } catch (error) {
        console.error("Error fetching backend alerts:", error);
      }
    };

    fetchBackendAlerts();
  }, [isAuthenticated]);

  const fetchAIAnalysis = async () => {
    try {
      setAiLoading(true);
      setAiError("");
      setUploadError("");
      setUploadMessage(null);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/ai/analyze",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI analysis failed.");
      }

      setAiResults(data);
    } catch (error) {
      console.error("AI analysis error:", error);
      setAiError(error.message);
    } finally {
      setAiLoading(false);
    }
  };


  // Listen for new alerts in real time using Socket.IO.
  useEffect(() => {
    if (!isAuthenticated) return;

    const token = localStorage.getItem("token");
    const socket = io("http://localhost:5000", {
      auth: { token },
    });

    socket.on("newSecurityLog", (data) => {
      const log = data.log;

      const formattedAlert = {
        event: log.eventType,
        source: log.sourceIp,
        severity:
          log.severity.charAt(0).toUpperCase() +
          log.severity.slice(1),
        time: new Date(log.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        explanation: log.message,
      };

      setBackendAlerts((previousAlerts) =>
        [formattedAlert, ...previousAlerts].slice(0, 100)
      );
    });

    socket.on("connect_error", (error) => {
      console.error("Socket.IO connection error:", error.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated]);

  const stats = [
    {
      title: "Total Security Events",
      value: backendAlerts.length.toString(),
      icon: "📊",
      change: "Live backend data (latest 100)",
      color: "cyan",
    },
    {
      title: "Threats Detected",
      value: backendAlerts
        .filter(
          (alert) =>
            alert.severity === "Critical" ||
            alert.severity === "High"
        )
        .length.toString(),
      icon: "🛡️",
      change: "Live backend data",
      color: "orange",
    },
    {
      title: "Critical Alerts",
      value: backendAlerts
        .filter((alert) => alert.severity === "Critical")
        .length.toString(),
      icon: "🚨",
      change: "Live backend data",
      color: "red",
    },
    {
      title: "Unique Log Sources",
      value: new Set(
        backendAlerts.map((alert) => alert.source).filter(Boolean)
      ).size.toString(),
      icon: "💻",
      change: "Based on latest 100 security logs",
      color: "purple",
    },
  ];


  const navigation =
    activeRole === "Admin"
      ? ["Overview", "Live Alerts", "User Management", "Settings"]
      : [
          "Overview",
          "Live Alerts",
          "Upload Logs",
          "Attack Timeline",
          "Threat Analysis",
          "Settings",
        ];

  

const icons = {
  Overview: LayoutDashboard,
  "Live Alerts": RadioTower,
  "Upload Logs": CloudUpload,
  "Attack Timeline": Activity,
  "Threat Analysis": ShieldAlert,
  "User Management": Users,
  Settings: Settings,
};



  const severityStyle = (severity) => {
    const styles = {
      Critical: "bg-red-500/10 text-red-400 border-red-500/30",
      High: "bg-orange-500/10 text-orange-400 border-orange-500/30",
      Medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
      Low: "bg-green-500/10 text-green-400 border-green-500/30",
    };

    return styles[severity] || styles.Low;
  };

  const changePage = (page) => {
    if (navigation.includes(page)) {
      setActivePage(page);
    }
  };

  // FILE VALIDATION
  const handleFile = (file) => {
    setUploadError("");
    setSelectedFile(null);

    if (!file) return;

    const allowedExtensions = ["log", "txt", "csv", "json"];
    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setUploadError(
        "Invalid file format. Please select LOG, TXT, CSV or JSON."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size must be less than 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const showUploadMessage = (type, text) => {
  setUploadMessage({ type, text });

  setTimeout(() => {
    setUploadMessage(null);
  }, 5000);
};
    
  const handleAnalyze = async () => {
    if (!selectedFile) {
      setUploadError("Please select a log file first.");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".json")) {
      setUploadError("Currently, only JSON files are supported.");
      return;
    }

    try {
      setAiLoading(true);
      setAiError("");
      setUploadError("");
      setUploadMessage(null);

      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        "http://localhost:5000/api/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      console.log("Upload response:", data);

      if (!response.ok) {
        throw new Error(data.message || "File upload failed.");
      }

      setAiResults(data);

      if (data.saved_logs > 0 && data.duplicate_logs > 0) {
        showUploadMessage(
          "success",
          `${data.saved_logs} logs uploaded successfully. ${data.duplicate_logs} duplicate logs skipped.`
        );
      } else if (data.saved_logs > 0) {
        showUploadMessage(
          "success",
          `${data.saved_logs} logs uploaded successfully!`
        );
      } else if (data.duplicate_logs > 0) {
        showUploadMessage(
          "duplicate",
          `${data.duplicate_logs} duplicate logs detected. No new logs saved.`
        );
      }

      if (data.ai_status === "failed") {
        setAiError(
          "Logs were saved successfully, but AI analysis failed."
        );
      }

      setSelectedFile(null);

    } catch (error) {
      console.error("Upload error:", error);
      setUploadError("");
      showUploadMessage("error", error.message);
    } finally {
      setAiLoading(false);
    }
  };


  const AlertTable = ({ data }) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left">
        <thead>
          <tr className="text-xs text-slate-500 border-b border-slate-800">
            <th className="p-4">EVENT</th>
            <th className="p-4">SOURCE IP</th>
            <th className="p-4">SEVERITY</th>
            <th className="p-4">TIME</th>
          </tr>
        </thead>
        <tbody>
          {data.map((alert, index) => (
            <tr
              key={`${alert.event}-${alert.time}-${index}`}
              className="border-b border-slate-800/70 hover:bg-slate-800/40 transition"
            >
              <td className="p-4 text-sm font-medium">{alert.event}</td>
              <td className="p-4 text-sm text-slate-400 font-mono">
                {alert.source}
              </td>
              <td className="p-4">
                <span
                  className={`px-3 py-1.5 rounded-lg text-xs border ${severityStyle(
                    alert.severity
                  )}`}
                >
                  {alert.severity}
                </span>
              </td>
              <td className="p-4 text-sm text-slate-400">{alert.time}</td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td
                colSpan="4"
                className="p-6 text-center text-sm text-slate-500"
              >
                No security alerts received yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 flex flex-col md:flex-row">
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 md:min-h-screen bg-[#0B1424] border-b md:border-b-0 md:border-r border-slate-800/80 p-4 flex flex-col shrink-0">
        <div className="flex items-center gap-3 mb-8 px-1">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-2xl">
            🛡️
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-wide">
              Cyber<span className="text-cyan-400">Sentinel</span>
            </h1>
            <p className="text-[10px] text-slate-500 tracking-widest uppercase">
              Threat Intelligence Platform
            </p>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 font-bold tracking-[2px] mb-3 px-3">
          WORKSPACE
        </p>
  
          <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto">
            {navigation.map((item) => (
              <button
                key={item}
                onClick={() => changePage(item)}
                className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                  activePage === item
                    ? "bg-cyan-400/10 text-cyan-300 border border-cyan-400/40 shadow-[0_0_18px_rgba(34,211,238,0.18)]"
                    : "text-slate-400 border border-transparent hover:bg-slate-800/80 hover:text-cyan-200 hover:border-cyan-500/20"
                }`}
              >
                <span
                  className={`text-xl w-6 text-center transition-all duration-300 ${
                    activePage === item
                      ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                      : "text-slate-400 group-hover:text-cyan-300"
                  }`}
                >
                  {React.createElement(icons[item], {
                    size: 20,
                    strokeWidth: 1.8,
                  })}
                </span>

                <span>{item}</span>

                {activePage === item && (
                  <>
                    <span className="ml-auto w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,1)] hidden md:block"></span>
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.9)]"></span>
                  </>
                )}
              </button>
            ))}
          </nav>


        <div className="hidden md:block mt-auto">
          <div className="rounded-xl bg-slate-800/50 border border-slate-700/60 p-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              <p className="text-sm font-semibold">System Status</p>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Backend-connected dashboard
            </p>
            <div className="h-1.5 bg-slate-700 rounded-full mt-3 overflow-hidden">
              <div className="h-full w-full bg-cyan-500 rounded-full"></div>
            </div>
          </div>
          <p className="text-[10px] text-slate-600 text-center mt-5">
            CYBERSENTINEL © 2026
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <p className="text-xs text-cyan-400 font-semibold tracking-widest uppercase mb-2">
              Security Operations Center
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">{activePage}</h2>
            <p className="text-sm text-slate-400 mt-2">
              Monitor, detect and investigate security activities.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-2 rounded-lg text-xs">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              Backend Connected
            </div>
            <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-3 py-2 rounded-lg text-xs">
              {activeRole}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg text-xs transition"
            >
              Logout
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {activePage === "Overview" && (
          <section className="space-y-6">
            {/* WELCOME PANEL */}
            <div className="relative overflow-hidden bg-gradient-to-r from-cyan-950/70 to-slate-900 border border-cyan-900/50 rounded-2xl p-6">
              <div className="relative z-10 max-w-xl">
                <p className="text-cyan-400 text-xs font-bold tracking-widest uppercase">
                  Security Intelligence
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold mt-3">
                  Welcome to CyberSentinel
                </h3>
                <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                  Monitor security events, investigate suspicious activities
                  and analyze potential cyber threats from one centralized
                  platform.
                </p>
                {activeRole === "Analyst" && (
                  <button
                    onClick={() => changePage("Upload Logs")}
                    className="mt-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm px-5 py-3 rounded-lg transition"
                  >
                    Upload Security Logs →
                  </button>
                )}
              </div>
              <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[100px] opacity-10 hidden lg:block">
                🛡️
              </div>
            </div>

            {/* STATISTICS */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg">Security Overview</h3>
                <span className="text-[10px] text-cyan-400 border border-cyan-500/20 bg-cyan-500/10 px-2 py-1 rounded">
                  LIVE BACKEND DATA
                </span>
              </div>

              
<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
  {stats.map((stat) => {
    const accent = {
      cyan: "from-cyan-400 to-cyan-600",
      orange: "from-orange-400 to-orange-600",
      red: "from-red-400 to-red-600",
      purple: "from-purple-400 to-purple-600",
    }[stat.color];

    const glow = {
      cyan: "group-hover:shadow-cyan-500/10",
      orange: "group-hover:shadow-orange-500/10",
      red: "group-hover:shadow-red-500/10",
      purple: "group-hover:shadow-purple-500/10",
    }[stat.color];

    return (
      <div
        key={stat.title}
        className={`group relative overflow-hidden bg-gradient-to-br from-[#142238] to-[#0D1728] border border-slate-700/70 hover:border-cyan-400/40 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${glow}`}
      >
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${accent}`} />

        <div className="flex justify-between items-start">
          <p className="text-xs font-medium text-slate-400">
            {stat.title}
          </p>

          <div className="w-11 h-11 rounded-xl bg-slate-800/80 border border-slate-700/70 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
            {stat.icon}
          </div>
        </div>

        <h3 className="text-4xl font-bold mt-6 tracking-tight text-white">
          {stat.value}
        </h3>

        <p className="text-xs text-slate-500 mt-3">
          {stat.change}
        </p>

        <div className={`absolute -right-8 -bottom-10 w-28 h-28 rounded-full bg-gradient-to-br ${accent} opacity-[0.06] blur-2xl pointer-events-none`} />
      </div>
    );
  })}
</div>

            </div>

            {/* ANALYTICS */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              
              
              {/* THREAT ACTIVITY */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#142238] to-[#0D1728] border border-slate-700/70 hover:border-cyan-500/30 rounded-2xl p-5 transition-all duration-300">
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <h3 className="font-semibold text-white text-base">
                      Threat Activity
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Recent security events from backend logs
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Activity size={21} />
                  </div>
                </div>

                {backendAlerts.length === 0 ? (
                  <div className="h-48 flex items-center justify-center text-sm text-slate-500">
                    No security activity available yet.
                  </div>
                ) : (
                  <>
                    <div className="h-48 flex items-end justify-around gap-3 pt-6 border-b border-l border-slate-700/70 px-3">
                      {backendAlerts.slice(0, 12).reverse().map((alert, index) => {
                        const severity = alert.severity?.toLowerCase();

                        const height =
                          severity === "critical" ? 100 :
                          severity === "high" ? 80 :
                          severity === "medium" ? 55 : 30;

                        return (
                          <div
                            key={`${alert.time}-${alert.event}-${index}`}
                            className="flex-1 flex flex-col justify-end h-full group"
                            title={`${alert.event} - ${alert.severity}`}
                          >
                            <div
                              className="w-full rounded-t-md bg-gradient-to-t from-cyan-700 to-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.12)] group-hover:shadow-[0_0_18px_rgba(34,211,238,0.4)] group-hover:brightness-125 transition-all duration-300"
                              style={{ height: `${height}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-500 mt-3">
                      <span>Older events</span>
                      <span>Recent events</span>
                    </div>
                  </>
                )}
              </div>


              
              {/* THREAT SEVERITY */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#142238] to-[#0D1728] border border-slate-700/70 rounded-2xl p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white text-base">
                      Threat Severity
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Distribution of the latest backend alerts
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                    <ShieldAlert size={21} className="text-red-400" />
                  </div>
                </div>

                <div className="space-y-6 mt-8">
                  {[
                    {
                      name: "Critical",
                      count: backendAlerts.filter(
                        (alert) => alert.severity === "Critical"
                      ).length,
                      color: "from-red-500 to-rose-400",
                      text: "text-red-400",
                    },
                    {
                      name: "High",
                      count: backendAlerts.filter(
                        (alert) => alert.severity === "High"
                      ).length,
                      color: "from-orange-500 to-amber-400",
                      text: "text-orange-400",
                    },
                    {
                      name: "Medium",
                      count: backendAlerts.filter(
                        (alert) => alert.severity === "Medium"
                      ).length,
                      color: "from-yellow-500 to-amber-300",
                      text: "text-yellow-400",
                    },
                    {
                      name: "Low",
                      count: backendAlerts.filter(
                        (alert) => alert.severity === "Low"
                      ).length,
                      color: "from-green-500 to-emerald-400",
                      text: "text-green-400",
                    },
                  ].map((item) => {
                    const percentage =
                      backendAlerts.length > 0
                        ? (item.count / backendAlerts.length) * 100
                        : 0;

                    return (
                      <div key={item.name}>
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${item.text.replace("text-", "bg-")}`} />
                            <span className="text-sm text-slate-300">
                              {item.name}
                            </span>
                          </div>

                          <span className={`text-sm font-bold ${item.text}`}>
                            {item.count}
                          </span>
                        </div>

                        <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-700`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {backendAlerts.length === 0 && (
                  <p className="text-xs text-slate-500 mt-6">
                    No backend security alerts have been received yet.
                  </p>
                )}
              </div>
            </div>
            {/* RECENT ALERTS */}
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 flex justify-between items-center gap-3">
                <div>
                  <h3 className="font-semibold">Recent Security Alerts</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Latest alerts received from the backend
                  </p>
                </div>
                <button
                  onClick={() => changePage("Live Alerts")}
                  className="text-xs text-cyan-400 hover:text-cyan-300"
                >
                  View All →
                </button>
              </div>
              <AlertTable data={backendAlerts.slice(0, 4)} />
            </div>

            {/* RECENT TIMELINE */}
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-semibold">Recent Attack Timeline</h3>
                {activeRole === "Analyst" && (
                  <button
                    onClick={() => changePage("Attack Timeline")}
                    className="text-xs text-cyan-400"
                  >
                    Explore →
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {backendAlerts.slice(0, 4).map((event, index) => (
                  <div
                    key={event.time}
                    className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 hover:border-cyan-500/30 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                      <p className="text-xs text-slate-400">{event.time}</p>
                    </div>
                    <p className="text-sm font-semibold mt-3">{event.event}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {event.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* LIVE ALERTS */}
        {activePage === "Live Alerts" && (
          <section className="space-y-5">
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h3 className="text-lg font-semibold">Security Alert Center</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Review and investigate security events.
                  </p>
                </div>
                <span className="text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-3 py-2 rounded-lg">
                  Live backend alerts
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[
                [
                  "Critical",
                  backendAlerts.filter((a) => a.severity === "Critical").length,
                  "text-red-400",
                ],
                [
                  "High",
                  backendAlerts.filter((a) => a.severity === "High").length,
                  "text-orange-400",
                ],
                [
                  "Medium",
                  backendAlerts.filter((a) => a.severity === "Medium").length,
                  "text-yellow-400",
                ],
                [
                  "Low",
                  backendAlerts.filter((a) => a.severity === "Low").length,
                  "text-green-400",
                ],
              ].map(([name, value, color]) => (
                <div
                  key={name}
                  className="bg-[#101B2D] border border-slate-800 rounded-xl p-5"
                >
                  <p className="text-sm text-slate-400">{name} Alerts</p>
                  <h3 className={`text-3xl font-bold mt-3 ${color}`}>
                    {value}
                  </h3>
                </div>
              ))}
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl overflow-hidden">
              <AlertTable data={backendAlerts} />
            </div>
          </section>
        )}

        {/* UPLOAD LOGS */}
        {activePage === "Upload Logs" && activeRole === "Analyst" && (
          <section className="space-y-5">
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5 sm:p-7">
              <h3 className="text-xl font-bold">Security Log Analyzer</h3>
              <p className="text-sm text-slate-400 mt-2">
                Upload system security logs for suspicious activity
                investigation.
              </p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFile(e.dataTransfer.files[0]);
                }}
                className={`mt-7 border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition ${
                  isDragging
                    ? "border-cyan-400 bg-cyan-500/10"
                    : "border-slate-700 hover:border-cyan-500/60 bg-slate-900/50"
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-3xl mx-auto">
                  📁
                </div>
                <h4 className="font-semibold text-lg mt-5">
                  Drag and drop your log file
                </h4>
                <p className="text-sm text-slate-500 mt-2">
                  or select a file from your computer
                </p>
                <input
                  type="file"
                  accept="json,application/json"
                  onChange={(e) => handleFile(e.target.files[0])}
                  className="block w-full max-w-xs mx-auto mt-5 text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-slate-950 file:font-bold file:cursor-pointer"
                />
                <p className="text-xs text-slate-500 mt-5">
                  Supported formats: JSON | Maximum size: 10 MB
                </p>
              </div>

              {uploadError && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-sm">
                  {uploadError}
                </div>
              )}

              {uploadMessage && (
                <div
                  className={`mt-4 rounded-lg border p-3 text-sm ${
                    uploadMessage.type === "success"
                      ? "bg-green-500/10 border-green-500/20 text-green-400"
                      : "bg-red-500/10 border-red-500/20 text-red-400"
                  }`}
                >
                  {uploadMessage.text}
                </div>
              )}

              {selectedFile && (
                <div className="mt-5 bg-slate-800/70 border border-cyan-500/20 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="text-sm font-semibold break-all">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {(selectedFile.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setUploadError("");
                    }}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove file ✕
                  </button>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={!selectedFile}
                  className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold px-6 py-3 rounded-lg text-sm transition"
                >
                  Analyze Logs →
                </button>
              </div>
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="font-semibold">Analysis Workflow</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
                {[
                  ["01", "Upload Logs", "Select a security log file."],
                  ["02", "AI Processing", "Analyze suspicious patterns."],
                  ["03", "View Results", "Review detected threats."],
                ].map(([number, title, desc]) => (
                  <div
                    key={number}
                    className="bg-slate-800/50 rounded-xl p-4"
                  >
                    <p className="text-cyan-400 font-bold text-xl">{number}</p>
                    <h4 className="font-semibold mt-3">{title}</h4>
                    <p className="text-xs text-slate-400 mt-2">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        
        {/* ATTACK TIMELINE */}
        {activePage === "Attack Timeline" && activeRole === "Analyst" && (
          <section className="space-y-5">

          {/* PAGE HEADER */}
          <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
            <h3 className="text-xl font-bold">
              Attack Timeline Investigation
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Follow security events recorded by your backend in chronological order.
            </p>

            <span className="inline-block mt-4 text-xs text-cyan-400 bg-cyan-500/10 px-3 py-2 rounded-lg">
              Live Security Events
            </span>
          </div>

          {/* TIMELINE SUMMARY */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-4">
              <p className="text-sm text-slate-400">
                Total Events
              </p>
              <h3 className="text-2xl font-bold mt-2">
                {backendAlerts.length}
              </h3>
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-4">
              <p className="text-sm text-slate-400">
                High Severity
              </p>
              <h3 className="text-2xl font-bold text-orange-400 mt-2">
                {backendAlerts.filter(
                  (event) => event.severity === "High"
                ).length}
              </h3>
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-4">
              <p className="text-sm text-slate-400">
                Critical Severity
              </p>
              <h3 className="text-2xl font-bold text-red-400 mt-2">
                {backendAlerts.filter(
                  (event) => event.severity === "Critical"
                ).length}
              </h3>
            </div>

          </div>

          {/* REAL SECURITY EVENT TIMELINE */}
          <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-6">

            <h3 className="text-lg font-semibold mb-6">
              Security Event History
            </h3>

            {backendAlerts.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-slate-400">
                  No security events available.
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Security events will appear here when they are recorded.
                </p>
              </div>
            ) : (
              <div className="space-y-6">

                {backendAlerts.map((event, index) => (
                  <div
                    key={`${event.event}-${event.source}-${event.time}-${index}`}
                    className="flex gap-4"
                  >

                    {/* TIMELINE MARKER */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-4 h-4 rounded-full ring-4 ring-opacity-10 ${
                          event.severity === "Critical"
                            ? "bg-red-500 ring-red-500"
                            : event.severity === "High"
                            ? "bg-orange-400 ring-orange-400"
                            : event.severity === "Medium"
                            ? "bg-yellow-400 ring-yellow-400"
                            : "bg-cyan-400 ring-cyan-400"
                        }`}
                      />

                      {index !== backendAlerts.length - 1 && (
                        <div className="w-0.5 flex-1 min-h-16 bg-slate-700" />
                      )}
                    </div>

                    {/* EVENT DETAILS */}
                    <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 flex-1 mb-2">

                      <div className="flex flex-wrap justify-between items-center gap-3">

                        <p className="text-xs text-cyan-400 font-semibold">
                          {event.time}
                        </p>

                        <span
                          className={`px-3 py-1 rounded-lg border text-xs ${severityStyle(
                            event.severity
                          )}`}
                        >
                          {event.severity}
                        </span>

                      </div>

                      <h4 className="font-semibold mt-3">
                        {event.event}
                      </h4>

                      <p className="text-sm text-slate-400 mt-2">
                        {event.explanation}
                      </p>

                      <div className="mt-4 pt-3 border-t border-slate-700">
                        <p className="text-xs text-slate-500">
                          Source IP
                        </p>

                        <p className="text-sm font-mono text-slate-300 mt-1">
                          {event.source || "Not available"}
                        </p>
                      </div>

                    </div>
                  </div>
                ))}

              </div>
            )}
          </div>

          {/* EVENT INFORMATION */}
          <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-5">
            <h4 className="text-cyan-400 font-semibold">
              Security Event Information
            </h4>

            <p className="text-sm text-slate-400 mt-2">
              This timeline displays security events retrieved from your
              authenticated backend API. Severity and event details are
              based on the records stored in MongoDB.
            </p>
          </div>

        </section>
      )}


              
      {/* THREAT ANALYSIS */}
      {activePage === "Threat Analysis" && activeRole === "Analyst" && (
        <section className="space-y-6">

          {/* PAGE HEADER */}
          <div>
            <h3 className="text-xl font-bold">
              AI Threat Analysis
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Understand suspicious activities and threats detected by AI.
            </p>

            <button
              onClick={fetchAIAnalysis}
              disabled={aiLoading}
              className="mt-4 px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50"
            >
              {aiLoading ? "Analyzing..." : "Run AI Analysis"}
            </button>

            {aiError && (
              <p className="mt-3 text-sm text-red-400">
                {aiError}
              </p>
            )}
          </div>

          {/* 1. THREAT SUMMARY CARDS */}
          <div>
            <h3 className="text-lg font-bold mb-4">
              Threat Summary
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              {/* TOTAL THREATS */}
              <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                <p className="text-sm text-slate-400">
                  Threats Detected
                </p>

                <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                  {aiResults?.results?.length ?? 0}
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  AI-detected threats
                </p>
              </div>

              {/* HIGH RISK */}
              <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                <p className="text-sm text-slate-400">
                  High Risk
                </p>

                <h2 className="text-3xl font-bold text-orange-400 mt-2">
                  {aiResults?.results?.filter(
                    (threat) => threat.severity?.toLowerCase() === "high"
                  ).length ?? 0}
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  High severity threats
                </p>
              </div>

              {/* CRITICAL THREATS */}
              <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                <p className="text-sm text-slate-400">
                  Critical Threats
                </p>

                <h2 className="text-3xl font-bold text-red-400 mt-2">
                  {aiResults?.results?.filter(
                    (threat) => threat.severity?.toLowerCase() === "critical"
                  ).length ?? 0}
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  Critical severity threats
                </p>
              </div>

              {/* ANALYSIS STATUS */}
              <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                <p className="text-sm text-slate-400">
                  Analysis Status
                </p>

                <h2 className="text-2xl font-bold mt-2">
                  {aiLoading
                    ? "Analyzing..."
                    : aiError
                    ? "Failed"
                    : aiResults?.success
                    ? "Complete"
                    : "Not Started"}
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  AI analysis progress
                </p>
              </div>

            </div>
          </div>

          {/* 2. AI-DETECTED THREATS */}
          <div>
            <h3 className="text-lg font-bold mb-4">
              AI-Detected Threats
            </h3>

            {/* NO ANALYSIS YET */}
            {!aiResults && !aiLoading && (
              <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                <p className="text-sm text-slate-400">
                  Click Run AI Analysis to detect threats from your security logs.
                </p>
              </div>
            )}

            {/* ANALYSIS RUNNING */}
            {aiLoading && (
              <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                <p className="text-sm text-cyan-400">
                  AI is analyzing your security logs. Please wait...
                </p>
              </div>
            )}

            {/* NO THREATS DETECTED */}
            {!aiLoading &&
              aiResults?.success &&
              aiResults.results?.length === 0 && (
                <div className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                  <p className="text-sm text-green-400">
                    No threats detected in the analyzed logs.
                  </p>
                </div>
              )}

            {/* INDIVIDUAL AI THREAT CARDS */}
            {aiResults?.results?.map((threat, index) => (
              <div
                key={threat.event_id || index}
                className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5 mb-4"
              >

                {/* ATTACK TYPE AND SEVERITY */}
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <h4 className="font-bold text-lg">
                    {threat.threat_type}
                  </h4>

                  <span
                    className={`px-3 py-1 rounded-lg border text-xs ${severityStyle(
                      threat.severity
                    )}`}
                  >
                    {threat.severity}
                  </span>
                </div>

                {/* THREAT DETAILS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">

                  <div>
                    <p className="text-xs text-slate-400">
                      Source IP
                    </p>
                    <p className="text-sm font-mono mt-1">
                      {threat.source_ip || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Destination IP
                    </p>
                    <p className="text-sm font-mono mt-1">
                      {threat.destination_ip || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Risk Score
                    </p>
                    <p className="text-2xl font-bold text-red-400 mt-1">
                      {threat.risk_score ?? "N/A"}/100
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Failed Login Attempts
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {threat.failed_logins ?? "N/A"}
                    </p>
                  </div>

                </div>

                {/* AI EXPLANATION */}
                <div className="bg-slate-800/60 rounded-xl p-4 mt-5">
                  <p className="text-xs text-cyan-400 font-bold tracking-wider">
                    WHY WAS THIS FLAGGED?
                  </p>

                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {threat.explanation || "No explanation available."}
                  </p>
                </div>

                {/* AI RECOMMENDATIONS */}
                <div className="mt-5">
                  <p className="text-xs text-cyan-400 font-bold tracking-wider mb-3">
                    AI RECOMMENDATIONS
                  </p>

                  {threat.recommendations?.length > 0 ? (
                    <ul className="space-y-2">
                      {threat.recommendations.map((recommendation, recIndex) => (
                        <li
                          key={recIndex}
                          className="text-sm text-slate-300 flex gap-2"
                        >
                          <span className="text-cyan-400">•</span>
                          <span>{recommendation}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No recommendations available.
                    </p>
                  )}
                </div>

              </div>
            ))}

          </div>

        </section>
      )}

        {/* ADMIN USER MANAGEMENT */}
        {activePage === "User Management" && activeRole === "Admin" && (
          <section className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
            <h3 className="text-xl font-bold">User Management</h3>
            <p className="text-sm text-slate-400 mt-2 mb-5">
              Manage users and their platform roles.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[450px] text-left">
                <thead>
                  <tr className="text-xs text-slate-500 border-b border-slate-800">
                    <th className="py-4">USER</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Gunjan", "Admin", "Active"],
                    ["Santoshi", "Admin", "Active"],
                    ["Shravani", "Analyst", "Active"],
                  ].map((user) => (
                    <tr
                      key={user[0]}
                      className="border-b border-slate-800 text-sm"
                    >
                      <td className="py-4">{user[0]}</td>
                      <td className="text-cyan-400">{user[1]}</td>
                      <td className="text-green-400">● {user[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              Demo user records. Real user management requires backend
              integration.
            </p>
          </section>
        )}

        
        {/* SETTINGS */}
        {activePage === "Settings" && (
          <section className="space-y-5">

            {/* PAGE HEADER */}
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xl font-bold">Platform Settings</h3>
              <p className="text-sm text-slate-400 mt-2">
                View your account and CyberSentinel platform information.
              </p>
            </div>

            {/* ACCOUNT INFORMATION */}
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="text-lg font-semibold text-cyan-400 mb-4">
                Account Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <p className="text-xs text-slate-400">Name</p>
                  <p className="text-sm font-semibold mt-2">
                    {currentUser?.name ||
                      currentUser?.fullName ||
                      currentUser?.username ||
                      "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Email Address</p>
                  <p className="text-sm font-semibold mt-2">
                    {currentUser?.email || "Not available"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Account Role</p>
                  <p className="text-sm font-semibold text-cyan-400 mt-2">
                    {activeRole}
                  </p>
                </div>
              </div>
            </div>

            {/* PLATFORM INFORMATION */}
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="text-lg font-semibold text-cyan-400 mb-4">
                Platform Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <p className="text-xs text-slate-400">Platform Name</p>
                  <p className="text-sm font-semibold mt-2">
                    CyberSentinel AI
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Frontend</p>
                  <p className="text-sm font-semibold mt-2">
                    React + Tailwind CSS
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Backend</p>
                  <p className="text-sm font-semibold mt-2">
                    Node.js + Express
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">AI Engine</p>
                  <p className="text-sm font-semibold mt-2">
                    Python + FastAPI
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Database</p>
                  <p className="text-sm font-semibold mt-2">
                    MongoDB
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Environment</p>
                  <p className="text-sm font-semibold mt-2">
                    Development / Demo
                  </p>
                </div>
              </div>
            </div>

            {/* SECURITY INFORMATION */}
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="text-lg font-semibold text-cyan-400 mb-4">
                Security Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <p className="text-xs text-slate-400">Authentication</p>
                  <p className="text-sm font-semibold mt-2">
                    JWT Authentication
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Session Status</p>
                  <p className="text-sm font-semibold text-green-400 mt-2">
                    Logged In
                  </p>
                </div>
              </div>
            </div>

          </section>
        )}


        {/* FOOTER */}
        <footer className="text-center text-xs text-slate-600 mt-10 pb-3 border-t border-slate-800 pt-5">
          CyberSentinel | AI-Powered Security Monitoring Platform
        </footer>
      </main>
    </div>
  );
}

export default App;
