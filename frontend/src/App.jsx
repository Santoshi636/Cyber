
import { useState } from "react";
import Login from "./Login";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [activeRole, setActiveRole] = useState("Analyst");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleLogin = (role) => {
    setActiveRole(role);
    setActivePage("Overview");
    setSelectedFile(null);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActivePage("Overview");
    setActiveRole("Analyst");
    setSelectedFile(null);
  };

  // DEMO DATA - Replace with backend data later

  const alerts = [
    {
      event: "Multiple Failed Login Attempts",
      source: "192.168.1.105",
      severity: "Critical",
      time: "10:42 AM",
      explanation:
        "Multiple unsuccessful login attempts were detected from the same IP address. This may indicate a brute-force attack.",
    },
    {
      event: "Unusual Network Traffic",
      source: "10.0.0.24",
      severity: "High",
      time: "10:35 AM",
      explanation:
        "Unusual network traffic was detected compared to normal network activity.",
    },
    {
      event: "Suspicious Login Location",
      source: "172.16.0.12",
      severity: "Medium",
      time: "10:20 AM",
      explanation:
        "A login attempt was detected from an unusual location and requires further investigation.",
    },
    {
      event: "Port Scanning Detected",
      source: "192.168.1.220",
      severity: "High",
      time: "09:55 AM",
      explanation:
        "Multiple ports were accessed in a short period, which may indicate network scanning activity.",
    },
  ];

  const stats = [
    {
      title: "Total Security Events",
      value: "12,458",
      icon: "📊",
      change: "Demo data",
      color: "cyan",
    },
    {
      title: "Threats Detected",
      value: "248",
      icon: "🛡️",
      change: "Demo data",
      color: "orange",
    },
    {
      title: "Critical Alerts",
      value: "18",
      icon: "🚨",
      change: "Demo data",
      color: "red",
    },
    {
      title: "Systems Monitored",
      value: "36",
      icon: "💻",
      change: "Demo data",
      color: "purple",
    },
  ];

  const timeline = [
    {
      time: "10:20 AM",
      event: "Suspicious Login Location",
      description: "Unusual login activity detected.",
      color: "yellow",
    },
    {
      time: "10:25 AM",
      event: "Unusual Activity Detected",
      description: "Activity requires investigation.",
      color: "orange",
    },
    {
      time: "10:35 AM",
      event: "Unusual Network Traffic",
      description: "Unexpected network behaviour detected.",
      color: "orange",
    },
    {
      time: "10:42 AM",
      event: "Multiple Failed Login Attempts",
      description: "Possible brute-force activity.",
      color: "red",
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
    Overview: "▦",
    "Live Alerts": "◉",
    "Upload Logs": "⇧",
    "Attack Timeline": "⌁",
    "Threat Analysis": "◎",
    "User Management": "♙",
    Settings: "⚙",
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
      setUploadError("Invalid file format. Please select LOG, TXT, CSV or JSON.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size must be less than 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      setUploadError("Please select a log file first.");
      return;
    }

    alert(
      "File selected successfully. Backend API and AI analysis integration are still pending."
    );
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
          {data.map((alert) => (
            <tr
              key={alert.event}
              className="border-b border-slate-800/70 hover:bg-slate-800/40 transition"
            >
              <td className="p-4 text-sm font-medium">
                {alert.event}
              </td>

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

              <td className="p-4 text-sm text-slate-400">
                {alert.time}
              </td>
            </tr>
          ))}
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

        <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto">
          {navigation.map((item) => (
            <button
              key={item}
              onClick={() => changePage(item)}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm whitespace-nowrap transition-all ${
                activePage === item
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-lg shadow-cyan-950/20"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              <span className="text-xl w-6 text-center">
                {icons[item]}
              </span>
              {item}
              {activePage === item && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 hidden md:block"></span>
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
              Demo interface active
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

            <h2 className="text-2xl sm:text-3xl font-bold">
              {activePage}
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Monitor, detect and investigate security activities.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-2 rounded-lg text-xs">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              Demo Mode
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
                  Monitor security events, investigate suspicious
                  activities and analyze potential cyber threats
                  from one centralized platform.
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
                <h3 className="font-semibold text-lg">
                  Security Overview
                </h3>
                <span className="text-[10px] text-yellow-400 border border-yellow-500/20 bg-yellow-500/10 px-2 py-1 rounded">
                  SAMPLE DATA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {stats.map((stat) => (
                  <div
                    key={stat.title}
                    className="bg-[#101B2D] border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 transition-all hover:-translate-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-slate-400">
                        {stat.title}
                      </p>

                      <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center text-xl">
                        {stat.icon}
                      </div>
                    </div>

                    <h3 className="text-3xl font-bold mt-5 tracking-tight">
                      {stat.value}
                    </h3>

                    <p className="text-xs text-slate-500 mt-2">
                      {stat.change}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* ANALYTICS */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

              {/* THREAT ACTIVITY */}

              <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h3 className="font-semibold">
                      Threat Activity
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Example activity visualization
                    </p>
                  </div>
                  <span className="text-xl">📈</span>
                </div>

                <div className="h-48 flex items-end justify-around gap-3 pt-6 border-b border-l border-slate-700 px-3">
                  {[35, 55, 40, 75, 48, 90, 65, 100, 58, 78, 45, 85].map(
                    (height, index) => (
                      <div
                        key={index}
                        className="flex-1 flex flex-col justify-end h-full"
                      >
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-cyan-700 to-cyan-400 opacity-80 hover:opacity-100 transition"
                          style={{ height: `${height}%` }}
                        ></div>
                      </div>
                    )
                  )}
                </div>

                <div className="flex justify-between text-[10px] text-slate-500 mt-3">
                  <span>Activity visualization</span>
                  <span>Sample chart</span>
                </div>
              </div>

              {/* SEVERITY */}

              <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold">
                  Threat Severity
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  Example severity distribution
                </p>

                <div className="space-y-5 mt-7">
                  {[
                    { name: "Critical", width: "85%", color: "bg-red-500" },
                    { name: "High", width: "65%", color: "bg-orange-500" },
                    { name: "Medium", width: "45%", color: "bg-yellow-500" },
                    { name: "Low", width: "25%", color: "bg-green-500" },
                  ].map((item) => (
                    <div key={item.name}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-300">
                          {item.name}
                        </span>
                        <span className="text-slate-500">Sample</span>
                      </div>

                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full`}
                          style={{ width: item.width }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RECENT ALERTS */}

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 flex justify-between items-center gap-3">
                <div>
                  <h3 className="font-semibold">
                    Recent Security Alerts
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Example detected security events
                  </p>
                </div>

                <button
                  onClick={() => changePage("Live Alerts")}
                  className="text-xs text-cyan-400 hover:text-cyan-300"
                >
                  View All →
                </button>
              </div>

              <AlertTable data={alerts.slice(0, 4)} />

              <p className="text-[10px] text-yellow-500/80 px-5 py-3 border-t border-slate-800">
                Demonstration data. Actual alerts will be provided by the backend.
              </p>
            </div>

            {/* RECENT TIMELINE */}

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-semibold">
                  Recent Attack Timeline
                </h3>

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
                {timeline.map((event) => (
                  <div
                    key={event.time}
                    className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 hover:border-cyan-500/30 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                      <p className="text-xs text-slate-400">
                        {event.time}
                      </p>
                    </div>

                    <p className="text-sm font-semibold mt-3">
                      {event.event}
                    </p>

                    <p className="text-xs text-slate-500 mt-2">
                      {event.description}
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
                  <h3 className="text-lg font-semibold">
                    Security Alert Center
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Review and investigate security events.
                  </p>
                </div>

                <span className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-3 py-2 rounded-lg">
                  Sample alerts
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                ["Critical", alerts.filter(a => a.severity === "Critical").length, "text-red-400"],
                ["High", alerts.filter(a => a.severity === "High").length, "text-orange-400"],
                ["Medium", alerts.filter(a => a.severity === "Medium").length, "text-yellow-400"],
              ].map(([name, value, color]) => (
                <div key={name} className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                  <p className="text-sm text-slate-400">{name} Alerts</p>
                  <h3 className={`text-3xl font-bold mt-3 ${color}`}>{value}</h3>
                </div>
              ))}
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl overflow-hidden">
              <AlertTable data={alerts} />
              <p className="text-xs text-slate-500 p-4 border-t border-slate-800">
                These are sample alerts for the frontend demonstration.
              </p>
            </div>

          </section>
        )}

        {/* UPLOAD LOGS */}

        {activePage === "Upload Logs" && activeRole === "Analyst" && (
          <section className="space-y-5">

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5 sm:p-7">
              <h3 className="text-xl font-bold">
                Security Log Analyzer
              </h3>

              <p className="text-sm text-slate-400 mt-2">
                Upload system security logs for suspicious activity investigation.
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
                  accept=".log,.txt,.csv,.json"
                  onChange={(e) => handleFile(e.target.files[0])}
                  className="block w-full max-w-xs mx-auto mt-5 text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-slate-950 file:font-bold file:cursor-pointer"
                />

                <p className="text-xs text-slate-500 mt-5">
                  Supported formats: LOG, TXT, CSV, JSON | Maximum size: 10 MB
                </p>
              </div>

              {uploadError && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-sm">
                  {uploadError}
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

              <div className="mt-6 bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4">
                <p className="text-xs text-yellow-400 font-semibold">
                  DEVELOPMENT STATUS
                </p>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  File selection and validation are implemented in the frontend.
                  Backend upload and AI analysis API integration are pending.
                </p>
              </div>
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="font-semibold">
                Analysis Workflow
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
                {[
                  ["01", "Upload Logs", "Select a security log file."],
                  ["02", "AI Processing", "Analyze suspicious patterns."],
                  ["03", "View Results", "Review detected threats."],
                ].map(([number, title, desc]) => (
                  <div key={number} className="bg-slate-800/50 rounded-xl p-4">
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

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xl font-bold">
                Attack Timeline Investigation
              </h3>
              <p className="text-sm text-slate-400 mt-2">
                Follow suspicious security events in chronological order.
              </p>
              <span className="inline-block mt-4 text-xs text-yellow-400 bg-yellow-500/10 px-3 py-2 rounded-lg">
                Demonstration timeline
              </span>
            </div>

            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-6">
              <div className="space-y-6">
                {timeline.map((event, index) => (
                  <div key={event.time} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-4 h-4 rounded-full bg-cyan-400 ring-4 ring-cyan-500/10"></div>

                      {index !== timeline.length - 1 && (
                        <div className="w-0.5 flex-1 min-h-16 bg-slate-700"></div>
                      )}
                    </div>

                    <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 flex-1 mb-2">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="text-xs text-cyan-400 font-semibold">
                          {event.time}
                        </p>
                        <span className="text-[10px] text-slate-500">
                          EVENT {index + 1}
                        </span>
                      </div>

                      <h4 className="font-semibold mt-2">
                        {event.event}
                      </h4>

                      <p className="text-sm text-slate-400 mt-2">
                        {event.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-5">
              <h4 className="text-cyan-400 font-semibold">
                AI Event Correlation
              </h4>
              <p className="text-sm text-slate-400 mt-2">
                Related security events can be connected using the planned
                NetworkX graph analysis service. Actual correlation results
                will appear after AI service integration.
              </p>
            </div>

          </section>
        )}

        {/* THREAT ANALYSIS */}

        {activePage === "Threat Analysis" && activeRole === "Analyst" && (
          <section className="space-y-5">

            <div>
              <h3 className="text-xl font-bold">
                AI Threat Analysis
              </h3>
              <p className="text-sm text-slate-400 mt-2">
                Understand suspicious activities and why they were flagged.
              </p>
            </div>

            {alerts.map((alert) => (
              <div
                key={alert.event}
                className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <h4 className="font-semibold">
                    {alert.event}
                  </h4>

                  <span className={`px-3 py-1 rounded-lg border text-xs ${severityStyle(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-3 font-mono">
                  Source IP: {alert.source}
                </p>

                <div className="bg-slate-800/60 rounded-xl p-4 mt-4">
                  <p className="text-xs text-cyan-400 font-bold tracking-wider">
                    WHY WAS THIS FLAGGED?
                  </p>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {alert.explanation}
                  </p>
                </div>
              </div>
            ))}

            <p className="text-xs text-yellow-500/80">
              Demonstration explanations. Actual AI-generated results will
              come from the Python AI service.
            </p>

          </section>
        )}

        {/* ADMIN USER MANAGEMENT */}

        {activePage === "User Management" && activeRole === "Admin" && (
          <section className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
            <h3 className="text-xl font-bold">
              User Management
            </h3>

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
                    <tr key={user[0]} className="border-b border-slate-800 text-sm">
                      <td className="py-4">{user[0]}</td>
                      <td className="text-cyan-400">{user[1]}</td>
                      <td className="text-green-400">● {user[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-500 mt-4">
              Demo user records. Real user management requires backend integration.
            </p>
          </section>
        )}

        {/* SETTINGS */}

        {activePage === "Settings" && (
          <section className="space-y-5">
            <div className="bg-[#101B2D] border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xl font-bold">
                Platform Settings
              </h3>
              <p className="text-sm text-slate-400 mt-2">
                CyberSentinel platform information.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ["Current Role", activeRole],
                ["Platform", "CyberSentinel"],
                ["Frontend", "React + Tailwind CSS"],
                ["Environment", "Development / Demo"],
              ].map(([title, value]) => (
                <div key={title} className="bg-[#101B2D] border border-slate-800 rounded-xl p-5">
                  <p className="text-xs text-slate-400">{title}</p>
                  <p className="text-sm font-semibold text-cyan-400 mt-3">
                    {value}
                  </p>
                </div>
              ))}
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
