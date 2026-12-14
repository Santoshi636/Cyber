import React from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CloudUpload,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const SEVERITY_RANK = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function parseAlertTime(rawTime) {
  if (!rawTime) return null;
  if (rawTime instanceof Date && !Number.isNaN(rawTime.getTime())) {
    return rawTime.getTime();
  }

  const direct = Date.parse(rawTime);
  if (!Number.isNaN(direct)) return direct;

  const match = String(rawTime)
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (match) {
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const seconds = Number(match[3] || 0);
    const meridiem = match[4]?.toLowerCase();
    if (meridiem === "pm" && hours < 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;
    const d = new Date();
    d.setHours(hours, minutes, seconds, 0);
    return d.getTime();
  }

  return null;
}

export default function OverviewDashboard({
  stats = [],
  backendAlerts = [],
  activeRole,
  changePage,
  aiResults,
  aiLoading,
  aiError,
  fetchAIAnalysis,
}) {
  const severityItems = [
    { name: "Critical", color: "#ef4444", text: "text-red-400" },
    { name: "High", color: "#f97316", text: "text-orange-400" },
    { name: "Medium", color: "#eab308", text: "text-yellow-400" },
    { name: "Low", color: "#10b981", text: "text-emerald-400" },
  ].map((item) => ({
    ...item,
    count: backendAlerts.filter(
      (alert) => alert.severity === item.name
    ).length,
  }));

  const total = backendAlerts.length;
  const aiThreats = aiResults?.results || [];

  const activityBuckets = React.useMemo(() => {
    if (!backendAlerts.length) return [];

    const withParsedTime = backendAlerts.map((alert, idx) => ({
      alert,
      ts: parseAlertTime(alert.time),
      idx,
    }));

    const hasValidTimestamps = withParsedTime.every((item) => item.ts !== null);

    if (!hasValidTimestamps) {
      const recent = backendAlerts.slice(0, 12).reverse();
      return recent.map((alert) => {
        const baseHeight =
          alert.severity === "Critical"
            ? 100
            : alert.severity === "High"
            ? 78
            : alert.severity === "Medium"
            ? 54
            : 30;

        return {
          label: alert.time || "Event",
          count: 1,
          severity: alert.severity || "Low",
          heightPercent: baseHeight,
          tooltip: `${alert.event} · ${alert.severity}${
            alert.time ? ` (${alert.time})` : ""
          }`,
        };
      });
    }

    const sorted = [...withParsedTime].sort((a, b) => a.ts - b.ts);
    const minTs = sorted[0].ts;
    const maxTs = sorted[sorted.length - 1].ts;
    const spanMs = Math.max(maxTs - minTs, 60 * 1000);
    const bucketCount = Math.min(12, Math.max(4, sorted.length));
    const bucketSize = spanMs / bucketCount;

    const buckets = Array.from({ length: bucketCount }, (_, i) => {
      const start = minTs + i * bucketSize;
      const end = i === bucketCount - 1 ? maxTs + 1 : start + bucketSize;
      const items = sorted.filter((item) => item.ts >= start && item.ts < end);

      let topSeverity = "Low";
      let topRank = 0;
      for (const { alert } of items) {
        const rank = SEVERITY_RANK[alert.severity] || 1;
        if (rank > topRank) {
          topRank = rank;
          topSeverity = alert.severity || "Low";
        }
      }

      const startLabel = new Date(start).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        label: startLabel,
        count: items.length,
        severity: items.length ? topSeverity : "Low",
        rawCount: items.length,
        tooltip: items.length
          ? `${items.length} event(s) around ${startLabel} · Peak: ${topSeverity}`
          : `0 events around ${startLabel}`,
      };
    });

    const maxCount = Math.max(...buckets.map((b) => b.rawCount), 1);

    return buckets.map((b) => ({
      ...b,
      heightPercent:
        b.rawCount === 0
          ? 8
          : Math.max(22, Math.round((b.rawCount / maxCount) * 100)),
    }));
  }, [backendAlerts]);

  const donutSegments = [];
  let currentPercent = 0;

  severityItems.forEach((item) => {
    const percent = total ? (item.count / total) * 100 : 0;
    donutSegments.push(
      `${item.color} ${currentPercent}% ${currentPercent + percent}%`
    );
    currentPercent += percent;
  });

  const severityClass = (severity) => {
    if (severity === "Critical")
      return "border-red-500/30 bg-red-500/10 text-red-300";
    if (severity === "High")
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    if (severity === "Medium")
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  };

  const activityColor = (severity) => {
    if (severity === "Critical")
      return "from-red-600 to-rose-400";
    if (severity === "High")
      return "from-orange-600 to-amber-300";
    if (severity === "Medium")
      return "from-yellow-600 to-yellow-300";
    return "from-emerald-600 to-emerald-300";
  };

  const latestThreatLabel =
    aiThreats[0]?.threat_type ||
    aiThreats[0]?.title ||
    aiThreats[0]?.event ||
    aiThreats[0]?.threat ||
    "No AI findings available";

  return (
    <section className="space-y-5">

      {/* Main dashboard heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-cyan-400">
            SECURITY OPERATIONS
          </p>
          <h3 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Threat Command Center
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Monitor, detect and investigate security activities.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          AUTHENTICATED SESSION
        </span>
      </div>

      {/* THREE-COLUMN DASHBOARD */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.6fr)_minmax(0,1fr)]">

        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-4">

          {/* THREAT OVERVIEW */}
          <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#122944] to-[#0b1526] p-4 shadow-[0_0_25px_rgba(34,211,238,0.06)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  THREAT OVERVIEW
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Latest backend records
                </p>
              </div>
              <Activity size={21} className="text-cyan-400" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {stats.map((stat, index) => {
                const accents = [
                  "border-cyan-400/20",
                  "border-orange-400/20",
                  "border-red-400/20",
                  "border-purple-400/20",
                ];
                const colors = [
                  "text-cyan-300",
                  "text-orange-300",
                  "text-red-300",
                  "text-purple-300",
                ];

                return (
                  <div
                    key={stat.title}
                    className={`rounded-xl border ${accents[index % 4]} bg-[#071426]/80 p-3.5 transition hover:-translate-y-1 hover:bg-[#11243b]`}
                  >
                    <p className="text-[11px] leading-4 text-slate-400">
                      {stat.title}
                    </p>
                    <p className={`mt-2 text-[26px] font-bold leading-tight ${colors[index % 4]}`}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {stat.change}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIVE THREATS */}
          <div className="flex-1 rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#15243a] to-[#0d192b] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  ACTIVE THREATS
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  By recorded severity
                </p>
              </div>
              <ShieldAlert size={21} className="text-orange-400" />
            </div>

            <div className="mt-5 flex flex-col items-center justify-center gap-5">
              <div
                className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
                style={{
                  background:
                    total > 0
                      ? `conic-gradient(${donutSegments.join(", ")})`
                      : "#25354a",
                  boxShadow: "0 0 24px rgba(34,211,238,0.10)",
                }}
              >
                <div className="flex h-[98px] w-[98px] flex-col items-center justify-center rounded-full border border-slate-700 bg-[#0d1a2c]">
                  <span className="text-[26px] font-bold leading-tight text-white">
                    {total}
                  </span>
                  <span className="text-[10px] tracking-widest text-slate-500">
                    EVENTS
                  </span>
                </div>
              </div>

              <div className="w-full max-w-[220px] space-y-2.5">
                {severityItems.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className={`font-bold ${item.text}`}>
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {total === 0 && (
              <p className="mt-4 text-center text-[11px] text-slate-500">
                Severity distribution will appear when logs are received.
              </p>
            )}
          </div>
        </div>

        {/* CENTER COLUMN */}
        <div className="flex flex-col gap-4">

          {/* GLOBAL THREAT MAP */}
          <div className="flex-1 relative isolate min-h-[390px] overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#061326] p-4 shadow-[0_0_35px_rgba(34,211,238,0.09)]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,153,220,0.18),transparent_68%)]" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-white">
                  GLOBAL THREAT MAP
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Security activity visualization
                </p>
              </div>
              <span className="rounded-md border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
                {total} EVENTS
              </span>
            </div>

            {/* ILLUSTRATIVE WORLD MAP */}
            <div className="relative mt-3 h-[218px] overflow-hidden">
              <svg
                viewBox="0 0 720 300"
                className="h-full w-full scale-[1.04]"
                role="img"
                aria-label="Illustrative world map"
              >
                <defs>
                  <pattern
                    id="cyber-map-grid"
                    width="18"
                    height="18"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 18 0 L 0 0 0 18"
                      fill="none"
                      stroke="#164e70"
                      strokeWidth="0.65"
                      opacity="0.45"
                    />
                  </pattern>
                  <filter id="cyber-map-glow">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <rect
                  width="720"
                  height="300"
                  fill="url(#cyber-map-grid)"
                  opacity="0.45"
                />

                <g
                  fill="#0c4263"
                  stroke="#1c9bd1"
                  strokeWidth="1.4"
                  opacity="0.78"
                >
                  <path d="M55 76 L79 52 112 43 137 52 153 72 180 77 191 98 177 117 158 119 146 143 126 151 113 177 92 170 83 145 64 132 53 106Z" />
                  <path d="M163 166 L184 176 199 204 195 230 181 259 168 278 155 250 150 220 139 194Z" />
                  <path d="M285 72 L307 57 332 61 344 78 337 95 319 99 311 116 294 110 280 91Z" />
                  <path d="M330 112 L359 99 390 108 405 132 398 160 383 177 372 205 353 225 339 202 333 172 316 149Z" />
                  <path d="M365 65 L402 46 446 48 477 61 514 57 547 74 582 82 604 104 588 122 558 116 539 132 510 124 489 143 463 130 443 145 421 126 399 132 386 109 362 103Z" />
                  <path d="M551 178 L576 166 603 174 619 194 611 216 589 226 565 213Z" />
                  <path d="M637 229 L651 222 663 231 657 244 642 245Z" />
                </g>

                <g
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="1.2"
                  opacity="0.55"
                >
                  <path d="M117 105 Q245 8 360 137 T590 102" strokeDasharray="4 6" />
                  <path d="M175 210 Q300 90 430 145 T585 195" strokeDasharray="4 6" />
                </g>

                <g filter="url(#cyber-map-glow)">
                  <circle cx="150" cy="104" r="4.5" fill="#fb7185" />
                  <circle cx="150" cy="104" r="12" fill="none" stroke="#fb7185" opacity="0.7" />
                  <circle cx="365" cy="124" r="4.5" fill="#fb7185" />
                  <circle cx="365" cy="124" r="13" fill="none" stroke="#fb7185" opacity="0.7" />
                  <circle cx="510" cy="116" r="4.5" fill="#fb7185" />
                  <circle cx="510" cy="116" r="12" fill="none" stroke="#fb7185" opacity="0.7" />
                </g>
              </svg>
            </div>

            <div className="relative z-10 mx-auto -mt-1 flex h-[120px] w-[120px] items-center justify-center rounded-full border border-cyan-300/50 bg-[#071a30]/95 shadow-[0_0_30px_rgba(34,211,238,0.25)]">
              <div className="absolute inset-2 rounded-full border border-dashed border-cyan-400/30" />
              <ShieldCheck
                size={64}
                strokeWidth={1.3}
                className="text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.75)]"
              />
            </div>

            <div className="relative z-10 mt-3 text-center">
              <p className="text-[13px] font-bold tracking-[0.16em] text-emerald-300">
                CYBERSENTINEL DEFENSE CORE
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Monitoring {total} recorded security events
              </p>
              <p className="mt-2 text-[9px] text-slate-600">
                Map is illustrative; live attack geolocation is not currently connected.
              </p>
            </div>
          </div>

          {/* THREAT ACTIVITY */}
          <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#10243a] to-[#0b1729] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  THREAT ACTIVITY
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Event volume & peak severity over time
                </p>
              </div>
              <Activity size={21} className="text-cyan-400" />
            </div>

            {activityBuckets.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-xs text-slate-500">
                No security activity available yet.
              </div>
            ) : (
              <div className="mt-5 flex h-40 items-end gap-2 border-b border-l border-slate-700/70 px-2">
                {activityBuckets.map((bucket, index) => (
                  <div
                    key={`${bucket.label}-${index}`}
                    className="group flex h-full min-w-0 flex-1 items-end"
                    title={bucket.tooltip}
                  >
                    <div
                      className={`w-full rounded-t-sm bg-gradient-to-t ${activityColor(
                        bucket.severity
                      )} ${
                        bucket.count === 0 ? "opacity-25" : "opacity-100"
                      } shadow-[0_0_12px_rgba(34,211,238,0.12)] transition group-hover:brightness-125`}
                      style={{ height: `${bucket.heightPercent}%` }}
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>{activityBuckets[0]?.label || "Older events"}</span>
              <span>
                {activityBuckets[activityBuckets.length - 1]?.label ||
                  "Recent events"}
              </span>
            </div>
            <p className="mt-2 text-[10px] text-slate-600">
              Bar height reflects event count per interval; color reflects peak severity.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-4">

          {/* THREAT DETECTION ENGINE */}
          <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-[#17243d] to-[#0b1526] p-4 shadow-[0_0_25px_rgba(167,139,250,0.06)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10">
                <BrainCircuit size={23} className="text-purple-300" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  THREAT DETECTION ENGINE
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  AI-powered analysis
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-purple-400/20 bg-[#071426]/70 p-3.5">
              <p className="text-[11px] text-slate-400">
                Analysis status
              </p>
              <p
                className={`mt-1 text-base font-bold ${
                  aiLoading ? "text-cyan-300" :
                  aiError ? "text-red-400" :
                  aiResults?.success ? "text-emerald-300" :
                  "text-slate-200"
                }`}
              >
                {aiLoading ? "Analysis running" :
                  aiError ? "Analysis error" :
                  aiResults?.success ? "Analysis completed" :
                  "Ready to analyze"}
              </p>
              <p className="mt-2 break-words text-[11px] text-slate-500">
                {aiLoading
                  ? "The AI engine is processing the available logs."
                  : aiError
                  ? aiError
                  : aiResults?.success
                  ? `${aiThreats.length} result(s) returned by the AI engine.`
                  : "Run the existing AI analysis to inspect your security logs."}
              </p>
            </div>

            <button
              onClick={() => changePage("Threat Analysis")}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-purple-400/30 bg-purple-400/10 px-3.5 py-2.5 text-[11px] font-bold text-purple-300 transition hover:bg-purple-400/20"
            >
              Open AI Threat Analysis <ArrowRight size={14} />
            </button>

            <button
              onClick={fetchAIAnalysis}
              disabled={aiLoading || activeRole !== "Analyst"}
              className="mt-2 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 px-3.5 py-2.5 text-[11px] font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {aiLoading ? "Analyzing..." : "Run AI Analysis"}
            </button>
          </div>

          {/* AI INSIGHTS */}
          <div className="flex-1 rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#10243a] to-[#0b1729] p-4 shadow-[0_0_25px_rgba(34,211,238,0.05)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  AI INSIGHTS
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Latest threat analysis summary
                </p>
              </div>
              <BrainCircuit size={21} className="text-cyan-400" />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-cyan-400/20 bg-[#071426]/80 p-3">
                <p className="text-[10px] text-slate-500">Findings</p>
                <p className="mt-2 text-xl font-bold text-cyan-300">
                  {aiThreats.length}
                </p>
              </div>

              <div className="rounded-xl border border-orange-400/20 bg-[#071426]/80 p-3">
                <p className="text-[10px] text-slate-500">High Risk</p>
                <p className="mt-2 text-xl font-bold text-orange-300">
                  {aiThreats.filter((item) =>
                    ["Critical", "High"].includes(item.severity)
                  ).length}
                </p>
              </div>

              <div className="rounded-xl border border-purple-400/20 bg-[#071426]/80 p-3">
                <p className="text-[10px] text-slate-500">Peak Score</p>
                <p className="mt-2 text-xl font-bold text-purple-300">
                  {aiThreats.reduce(
                    (max, item) => Math.max(max, Number(item.risk_score) || 0),
                    0
                  )}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-slate-700/50 bg-[#071426]/60 p-3">
              <p className="text-[10px] text-slate-500">Latest detected threat</p>
              <p className="mt-1 truncate text-xs font-semibold text-slate-200">
                {latestThreatLabel}
              </p>
            </div>
          </div>

          {/* PLATFORM MODULES */}
          <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#102b30] to-[#0d192b] p-4">
            <p className="text-[11px] font-bold tracking-widest text-slate-200">
              PLATFORM MODULES
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              Navigate to existing capabilities
            </p>

            <div className="mt-4 space-y-3">
              <button
                onClick={() => changePage("Upload Logs")}
                className="flex w-full items-center gap-3 rounded-lg border border-cyan-500/20 bg-[#071426]/70 p-3.5 text-left transition hover:border-cyan-400/50 hover:bg-cyan-500/10"
              >
                <CloudUpload size={18} className="text-cyan-300" />
                <span className="text-[11px] font-medium text-slate-300">
                  Upload security logs
                </span>
                <ArrowRight size={14} className="ml-auto text-slate-500" />
              </button>

              <button
                onClick={() => changePage("Attack Timeline")}
                className="flex w-full items-center gap-3 rounded-lg border border-purple-500/20 bg-[#071426]/70 p-3.5 text-left transition hover:border-purple-400/50 hover:bg-purple-500/10"
              >
                <Activity size={18} className="text-purple-300" />
                <span className="text-[11px] font-medium text-slate-300">
                  Attack timeline
                </span>
                <ArrowRight size={14} className="ml-auto text-slate-500" />
              </button>

              <button
                onClick={() => changePage("Live Alerts")}
                className="flex w-full items-center gap-3 rounded-lg border border-orange-500/20 bg-[#071426]/70 p-3.5 text-left transition hover:border-orange-400/50 hover:bg-orange-500/10"
              >
                <AlertTriangle size={18} className="text-orange-300" />
                <span className="text-[11px] font-medium text-slate-300">
                  Live security alerts
                </span>
                <ArrowRight size={14} className="ml-auto text-slate-500" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH THREAT ACTIVITY FEED */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#102238] to-[#0b1526] shadow-[0_0_25px_rgba(34,211,238,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/60 p-4">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-white">
              THREAT ACTIVITY FEED
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Latest live security events from your backend
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-semibold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            LIVE EVENT FEED
          </div>
        </div>

        {backendAlerts.length > 0 ? (
          <div className="grid grid-cols-1 divide-y divide-slate-700/50 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3 xl:grid-cols-5">
            {backendAlerts.slice(0, 5).map((alert, index) => (
              <div
                key={`${alert.event}-${alert.time}-${index}`}
                className="border-slate-700/50 p-4 transition hover:bg-cyan-500/5 sm:border-r"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-1 text-[9px] font-bold uppercase ${severityClass(alert.severity)}`}
                  >
                    {alert.severity}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {alert.time}
                  </span>
                </div>

                <p className="mt-3 truncate text-[13px] font-semibold text-slate-200">
                  {alert.event}
                </p>
                <p className="mt-1 truncate text-[11px] text-cyan-300">
                  {alert.source || "Source IP unavailable"}
                </p>
                <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-slate-500">
                  {alert.explanation || "No additional event details."}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <ShieldAlert size={30} className="mx-auto text-slate-600" />
            <p className="mt-3 text-xs text-slate-400">
              No security alerts received yet.
            </p>
            <p className="mt-1 text-[11px] text-slate-600">
              New events will appear here when your backend records them.
            </p>
          </div>
        )}

        <button
          onClick={() => changePage("Live Alerts")}
          className="flex w-full items-center justify-center gap-2 border-t border-slate-700/60 p-3 text-[11px] font-semibold text-cyan-400 transition hover:bg-cyan-500/10"
        >
          View all security alerts <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}