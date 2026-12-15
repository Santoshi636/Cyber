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
  const aiThreats = Array.isArray(aiResults?.results)
    ? aiResults.results
    : [];

  const total = backendAlerts.length;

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

  const aiSeverityItems = [
    { name: "Critical", color: "bg-red-500", text: "text-red-400" },
    { name: "High", color: "bg-orange-500", text: "text-orange-400" },
    { name: "Medium", color: "bg-yellow-500", text: "text-yellow-400" },
    { name: "Low", color: "bg-emerald-500", text: "text-emerald-400" },
  ].map((item) => {
    const count = aiThreats.filter(
      (threat) => threat.severity === item.name
    ).length;

    return {
      ...item,
      count,
      percentage: aiThreats.length
        ? Math.round((count / aiThreats.length) * 100)
        : 0,
    };
  });

  const scoredThreats = aiThreats.filter(
    (item) =>
      item.risk_score !== null &&
      item.risk_score !== undefined &&
      item.risk_score !== "" &&
      Number.isFinite(Number(item.risk_score))
  );

  const averageRisk = scoredThreats.length
    ? Math.round(
        scoredThreats.reduce(
          (sum, item) => sum + Number(item.risk_score),
          0
        ) / scoredThreats.length
      )
    : null;

  const peakRisk = scoredThreats.length
    ? Math.max(
        ...scoredThreats.map((item) => Number(item.risk_score))
      )
    : null;

  const sortedThreats = [...aiThreats].sort(
    (a, b) =>
      (Number(b.risk_score) || 0) -
      (Number(a.risk_score) || 0)
  );

  const topThreats = sortedThreats.slice(0, 3);

  const latestThreatLabel =
    aiThreats[0]?.threat_type ||
    aiThreats[0]?.title ||
    aiThreats[0]?.event ||
    aiThreats[0]?.threat ||
    "No AI findings available";

  const severityClass = (severity) => {
    if (severity === "Critical")
      return "border-red-500/30 bg-red-500/10 text-red-300";

    if (severity === "High")
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";

    if (severity === "Medium")
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";

    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  };

  const donutSegments = [];
  let currentPercent = 0;

  severityItems.forEach((item) => {
    const percent = total
      ? (item.count / total) * 100
      : 0;

    donutSegments.push(
      `${item.color} ${currentPercent}% ${currentPercent + percent}%`
    );

    currentPercent += percent;
  });

  const highRiskCount = aiThreats.filter((item) =>
    ["Critical", "High"].includes(item.severity)
  ).length;

  const panel =
    "rounded-2xl border p-4 shadow-[0_0_25px_rgba(34,211,238,0.04)]";

  const analysisSummary = aiLoading
    ? "The AI engine is currently processing available security logs."
    : aiError
      ? aiError
      : aiResults?.success
        ? `Analysis completed. The AI engine returned ${aiThreats.length} finding(s).`
        : "AI analysis has not been completed yet. Run the analysis to view intelligence results.";

  return (
    <section className="space-y-4">

      {/* DASHBOARD HEADING */}
      <div className="-mt-8 flex flex-wrap items-center justify-between gap-3">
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
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">

        {/* LEFT COLUMN */}
        <div className="flex min-w-0 flex-col gap-3">

          {/* THREAT OVERVIEW */}
          <div className={`${panel} border-cyan-500/25 bg-gradient-to-br from-[#122944] to-[#0b1526]`}>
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

            <div className="mt-3 grid grid-cols-2 gap-2.5">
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
                    className={`rounded-xl border ${accents[index % 4]} bg-[#071426]/80 p-3 transition hover:-translate-y-0.5 hover:bg-[#11243b]`}
                  >
                    <p className="text-[11px] leading-4 text-slate-400">
                      {stat.title}
                    </p>

                    <p className={`mt-1.5 text-2xl font-bold leading-tight ${colors[index % 4]}`}>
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
          <div className={`${panel} border-orange-500/20 bg-gradient-to-br from-[#15243a] to-[#0d192b]`}>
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

            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-around lg:flex-col">
              <div
                className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
                style={{
                  background:
                    total > 0
                      ? `conic-gradient(${donutSegments.join(", ")})`
                      : "#25354a",
                  boxShadow: "0 0 24px rgba(34,211,238,0.10)",
                }}
              >
                <div className="flex h-[86px] w-[86px] flex-col items-center justify-center rounded-full border border-slate-700 bg-[#0d1a2c]">
                  <span className="text-2xl font-bold leading-tight text-white">
                    {total}
                  </span>
                  <span className="text-[9px] tracking-widest text-slate-500">
                    EVENTS
                  </span>
                </div>
              </div>

              <div className="w-full max-w-[220px] space-y-2">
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
              <p className="mt-3 text-center text-[11px] text-slate-500">
                Severity distribution will appear when logs are received.
              </p>
            )}
          </div>

          {/* TOP DETECTED THREATS */}
          <div className={`${panel} border-orange-500/20 bg-gradient-to-br from-[#17243a] to-[#0b1729]`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  TOP DETECTED THREATS
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Ranked by AI risk score
                </p>
              </div>

              <ShieldAlert size={20} className="text-orange-400" />
            </div>

            {topThreats.length > 0 ? (
              <div className="mt-3 space-y-2">
                {topThreats.map((threat, index) => (
                  <div
                    key={`${threat.threat_type || "threat"}-${index}`}
                    className="rounded-lg border border-slate-700/50 bg-[#071426]/70 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                            threat.severity === "Critical"
                              ? "bg-red-500/15 text-red-400"
                              : threat.severity === "High"
                                ? "bg-orange-500/15 text-orange-400"
                                : threat.severity === "Medium"
                                  ? "bg-yellow-500/15 text-yellow-400"
                                  : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          <AlertTriangle size={14} />
                        </span>

                        <div className="min-w-0">
                          <p className="break-words text-[11px] font-semibold text-slate-200">
                            {threat.threat_type ||
                              threat.title ||
                              threat.event ||
                              threat.threat ||
                              "Detected threat"}
                          </p>

                          <p
                            className={`mt-1 text-[10px] ${
                              threat.severity === "Critical"
                                ? "text-red-400"
                                : threat.severity === "High"
                                  ? "text-orange-400"
                                  : threat.severity === "Medium"
                                    ? "text-yellow-400"
                                    : "text-emerald-400"
                            }`}
                          >
                            {threat.severity || "Severity unavailable"}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-bold text-cyan-300">
                        {threat.risk_score !== null &&
                        threat.risk_score !== undefined &&
                        threat.risk_score !== "" &&
                        Number.isFinite(Number(threat.risk_score))
                          ? `${threat.risk_score}/100`
                          : "--"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed border-slate-700 bg-[#071426]/50 p-4 text-center">
                <ShieldCheck
                  size={24}
                  className="mx-auto text-slate-600"
                />

                <p className="mt-2 text-[11px] text-slate-400">
                  No AI findings available yet.
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Run AI analysis to populate threat intelligence.
                </p>
              </div>
            )}

            {aiThreats.length > 3 && (
              <button
                onClick={() => changePage("Threat Analysis")}
                className="mt-3 flex w-full items-center justify-center gap-2 border-t border-slate-700/50 pt-3 text-[10px] font-semibold text-cyan-400 hover:text-cyan-300"
              >
                View all {aiThreats.length} findings
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* CENTER COLUMN */}
        <div className="flex min-w-0 flex-col gap-3">

          {/* AI CORE */}
          <div className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-br from-[#101a35] via-[#09172d] to-[#10112b] p-5 shadow-[0_0_35px_rgba(139,92,246,0.10)]">

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.12),transparent_70%)]" />

            <div className="relative z-10">

              <div className="border-b border-purple-400/20 pb-3">
                <p className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-200 via-fuchsia-200 to-cyan-200 bg-clip-text text-sm font-black uppercase tracking-[0.22em] text-transparent drop-shadow-[0_0_14px_rgba(168,85,247,0.65)]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-fuchsia-400 shadow-[0_0_12px_rgba(232,121,249,1)]" />
                  ARTIFICIAL INTELLIGENCE CORE
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  CyberSentinel AI threat intelligence
                </p>
              </div>

              {/* SHIELD & LOCK CORE WITH ROTATING OUTER RING */}
              <div className="mx-auto mt-5 flex h-56 w-56 items-center justify-center">
                <svg
                  viewBox="0 0 200 200"
                  className="h-full w-full overflow-visible"
                  role="img"
                  aria-label="CyberSentinel AI lock shield with rotating outer circle"
                >
                  {/* Rotating outer segmented circle */}
                  <g
                    style={{ transformOrigin: "100px 100px" }}
                    className={
                      aiLoading
                        ? "animate-[spin_3s_linear_infinite]"
                        : "animate-[spin_9s_linear_infinite]"
                    }
                  >
                    <circle
                      cx="100"
                      cy="100"
                      r="86"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="3.5"
                      strokeDasharray="18 10 7 10"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Inner solid blue ring */}
                  <circle
                    cx="100"
                    cy="100"
                    r="68"
                    fill="#071a30"
                    stroke="#1ea3ec"
                    strokeWidth="5"
                  />

                  {/* Shield outline */}
                  <path
                    d="M 100 54 L 132 67 V 102 C 132 125 118 140 100 148 C 82 140 68 125 68 102 V 67 Z"
                    fill="#08243e"
                    stroke="#29a9f0"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />

                  {/* Padlock shackle */}
                  <path
                    d="M 88 94 V 85 A 12 12 0 0 1 112 85 V 94"
                    fill="none"
                    stroke="#7dd3fc"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />

                  {/* Padlock body */}
                  <rect
                    x="85"
                    y="94"
                    width="30"
                    height="24"
                    rx="4"
                    fill="#7dd3fc"
                  />

                  {/* Keyhole */}
                  <circle cx="100" cy="103.5" r="2.8" fill="#08243e" />
                  <path d="M 98.8 106 H 101.2 L 102 112 H 98 Z" fill="#08243e" />
                </svg>
              </div>

              {/* AI COUNTERS */}
              <div className="mt-3 grid grid-cols-2 gap-3">

                <div className="rounded-xl border border-cyan-400/20 bg-[#071426]/75 p-3 text-center">
                  <p className="text-2xl font-bold text-cyan-300">
                    {total}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Security Events
                  </p>
                </div>

                <div className="rounded-xl border border-purple-400/20 bg-[#071426]/75 p-3 text-center">
                  <p className="text-2xl font-bold text-purple-300">
                    {aiThreats.length}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    AI Findings
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* OVERALL RISK SCORE + AI FINDINGS - COMBINED CARD */}
          <div className={`${panel} border-cyan-400/20 bg-gradient-to-br from-[#10243a] to-[#0b1729]`}>
            <div className="grid grid-cols-2 divide-x divide-slate-700/60">

              {/* OVERALL RISK SCORE */}
              <div className="min-w-0 pr-3">
                <p className="text-[10px] font-bold tracking-wider text-slate-300">
                  OVERALL RISK SCORE
                </p>

                <div className="mt-3 flex flex-wrap items-baseline gap-1">
                  <span className="text-3xl font-bold text-cyan-300">
                    {averageRisk ?? "--"}
                  </span>

                  <span className="text-[10px] text-slate-500">
                    / 100
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-500"
                    style={{ width: `${averageRisk ?? 0}%` }}
                  />
                </div>

                <p className="mt-2 text-[10px] text-slate-500">
                  Average AI risk
                </p>
              </div>

              {/* AI FINDINGS */}
              <div className="min-w-0 pl-3">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert
                    size={16}
                    className="shrink-0 text-purple-300"
                  />

                  <p className="text-[10px] font-bold tracking-wider text-slate-300">
                    AI FINDINGS
                  </p>
                </div>

                <p className="mt-3 text-3xl font-bold text-purple-300">
                  {aiThreats.length}
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Total findings
                </p>

                <div className="mt-3 border-t border-slate-700/50 pt-2">
                  <p className="text-[10px] text-slate-400">
                    Critical + High
                  </p>

                  <p className="mt-1 text-sm font-bold text-orange-300">
                    {highRiskCount}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* AI THREAT SEVERITY DISTRIBUTION */}
          <div className={`${panel} border-cyan-500/25 bg-gradient-to-br from-[#10243a] to-[#0b1729]`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  AI THREAT SEVERITY DISTRIBUTION
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Distribution of AI findings
                </p>
              </div>

              <Activity size={20} className="text-cyan-400" />
            </div>

            <div className="mt-5 space-y-4">
              {aiSeverityItems.map((level) => (
                <div key={level.name}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className={level.text}>
                      {level.name}
                    </span>

                    <span className="text-slate-400">
                      {level.count} · {level.percentage}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${level.color} transition-all duration-500`}
                      style={{ width: `${level.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {!aiThreats.length && (
              <p className="mt-4 text-center text-[10px] text-slate-500">
                Run AI analysis to view severity distribution.
              </p>
            )}

            <div className="mt-5 border-t border-slate-700/50 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Total AI findings
                </span>

                <span className="text-sm font-bold text-cyan-300">
                  {aiThreats.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex min-w-0 flex-col gap-3">

          {/* THREAT DETECTION ENGINE */}
          <div className={`${panel} border-purple-500/20 bg-gradient-to-br from-[#17243d] to-[#0b1526]`}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10">
                <BrainCircuit size={22} className="text-purple-300" />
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

            <div className="mt-3 rounded-xl border border-purple-400/20 bg-[#071426]/70 p-3">
              <p className="text-[11px] text-slate-400">
                Analysis status
              </p>

              <p
                className={`mt-1 text-base font-bold ${
                  aiLoading
                    ? "text-cyan-300"
                    : aiError
                      ? "text-red-400"
                      : aiResults?.success
                        ? "text-emerald-300"
                        : "text-slate-200"
                }`}
              >
                {aiLoading
                  ? "Analysis running"
                  : aiError
                    ? "Analysis error"
                    : aiResults?.success
                      ? "Analysis completed"
                      : "Ready to analyze"}
              </p>

              <p className="mt-1.5 break-words text-[11px] text-slate-500">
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
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-purple-400/30 bg-purple-400/10 px-3 py-2.5 text-[11px] font-bold text-purple-300 transition hover:bg-purple-400/20"
            >
              Open AI Threat Analysis
              <ArrowRight size={14} />
            </button>

            <button
              onClick={fetchAIAnalysis}
              disabled={aiLoading || activeRole !== "Analyst"}
              className="mt-2 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 px-3 py-2.5 text-[11px] font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {aiLoading ? "Analyzing..." : "Run AI Analysis"}
            </button>
          </div>

          {/* AI INSIGHTS */}
          <div className={`${panel} border-cyan-500/20 bg-gradient-to-br from-[#10243a] to-[#0b1729]`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-slate-200">
                  AI INSIGHTS
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Latest threat analysis metrics
                </p>
              </div>

              <BrainCircuit size={21} className="text-cyan-400" />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-cyan-400/20 bg-[#071426]/80 p-2.5">
                <p className="text-[10px] text-slate-500">
                  Findings
                </p>
                <p className="mt-1.5 text-xl font-bold text-cyan-300">
                  {aiThreats.length}
                </p>
              </div>

              <div className="rounded-xl border border-orange-400/20 bg-[#071426]/80 p-2.5">
                <p className="text-[10px] text-slate-500">
                  High Risk
                </p>
                <p className="mt-1.5 text-xl font-bold text-orange-300">
                  {highRiskCount}
                </p>
              </div>

              <div className="rounded-xl border border-purple-400/20 bg-[#071426]/80 p-2.5">
                <p className="text-[10px] text-slate-500">
                  Peak Score
                </p>
                <p className="mt-1.5 text-xl font-bold text-purple-300">
                  {peakRisk ?? "--"}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-slate-700/50 bg-[#071426]/60 p-3">
              <p className="text-[10px] text-slate-500">
                Latest detected threat
              </p>

              <p className="mt-1 break-words text-xs font-semibold text-slate-200">
                {latestThreatLabel}
              </p>
            </div>

            <div className="mt-3 border-t border-slate-700/50 pt-3">
              <div className="flex items-center gap-2">
                <Activity size={15} className="text-cyan-400" />

                <p className="text-[10px] font-bold tracking-widest text-cyan-300">
                  ANALYSIS SUMMARY
                </p>
              </div>

              <p className="mt-2 break-words text-[11px] leading-5 text-slate-400">
                {analysisSummary}
              </p>
            </div>
          </div>

          {/* PLATFORM MODULES */}
          <div className={`${panel} flex h-full min-h-[320px] flex-col border-emerald-500/20 bg-gradient-to-br from-[#102b30] to-[#0d192b]`}>

            {/* HEADING */}
            <div>
              <p className="text-[11px] font-bold tracking-widest text-slate-200">
                PLATFORM MODULES
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Navigate to existing capabilities
              </p>
            </div>

            {/* STRETCHED MODULE CONTENT */}
            <div className="mt-4 flex flex-1 flex-col justify-between gap-3">

              {/* UPLOAD LOGS */}
              <button
                onClick={() => changePage("Upload Logs")}
                className="flex min-h-[65px] flex-1 items-center gap-3 rounded-xl border border-cyan-500/20 bg-[#071426]/70 p-4 text-left transition hover:border-cyan-400/50 hover:bg-cyan-500/10"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10">
                  <CloudUpload size={21} className="text-cyan-300" />
                </div>

                <span className="text-xs font-semibold text-slate-300">
                  Upload security logs
                </span>

                <ArrowRight size={16} className="ml-auto shrink-0 text-slate-500" />
              </button>

              {/* ATTACK TIMELINE */}
              <button
                onClick={() => changePage("Attack Timeline")}
                className="flex min-h-[65px] flex-1 items-center gap-3 rounded-xl border border-purple-500/20 bg-[#071426]/70 p-4 text-left transition hover:border-purple-400/50 hover:bg-purple-500/10"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-400/10">
                  <Activity size={21} className="text-purple-300" />
                </div>

                <span className="text-xs font-semibold text-slate-300">
                  Attack timeline
                </span>

                <ArrowRight size={16} className="ml-auto shrink-0 text-slate-500" />
              </button>

              {/* LIVE ALERTS */}
              <button
                onClick={() => changePage("Live Alerts")}
                className="flex min-h-[65px] flex-1 items-center gap-3 rounded-xl border border-orange-500/20 bg-[#071426]/70 p-4 text-left transition hover:border-orange-400/50 hover:bg-orange-500/10"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-400/10">
                  <AlertTriangle size={21} className="text-orange-300" />
                </div>

                <span className="text-xs font-semibold text-slate-300">
                  Live security alerts
                </span>

                <ArrowRight size={16} className="ml-auto shrink-0 text-slate-500" />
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
          View all security alerts
          <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}