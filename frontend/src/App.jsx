
import { useState } from "react";
import Login from "./Login";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [activeRole, setActiveRole] = useState("Analyst");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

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
      change: "+12.5%",
      icon: "📊",
    },
    {
      title: "Threats Detected",
      value: "248",
      change: "+8.2%",
      icon: "🛡️",
    },
    {
      title: "Critical Alerts",
      value: "18",
      change: "Needs attention",
      icon: "🚨",
    },
    {
      title: "Systems Monitored",
      value: "36",
      change: "All systems online",
      icon: "💻",
    },
  ];

  const timeline = [
    {
      time: "10:20 AM",
      event: "Suspicious Login Location",
      color: "text-yellow-400",
    },
    {
      time: "10:25 AM",
      event: "Unusual Activity Detected",
      color: "text-orange-400",
    },
    {
      time: "10:35 AM",
      event: "Unusual Network Traffic",
      color: "text-orange-400",
    },
    {
      time: "10:42 AM",
      event: "Multiple Failed Login Attempts",
      color: "text-red-400",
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
    Overview: "📊",
    "Live Alerts": "🚨",
    "Upload Logs": "📁",
    "Attack Timeline": "📈",
    "Threat Analysis": "🧠",
    "User Management": "👥",
    Settings: "⚙️",
  };

  const changePage = (page) => {
    if (navigation.includes(page)) {
      setActivePage(page);
    }
  };

  const severityStyle = (severity) => {
    if (severity === "Critical") {
      return "bg-red-500/15 text-red-400 border border-red-500/30";
    }

    if (severity === "High") {
      return "bg-orange-500/15 text-orange-400 border border-orange-500/30";
    }

    return "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30";
  };

  const AlertTable = ({ data }) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left">
        <thead>
          <tr className="text-xs text-slate-500 border-b border-slate-800">
            <th className="p-3">EVENT</th>
            <th className="p-3">SOURCE IP</th>
            <th className="p-3">SEVERITY</th>
            <th className="p-3">TIME</th>
          </tr>
        </thead>

        <tbody>
          {data.map((alert) => (
            <tr
              key={alert.event}
              className="border-b border-slate-800/70 hover:bg-slate-800/40"
            >
              <td className="p-3 text-sm font-medium">
                {alert.event}
              </td>

              <td className="p-3 text-sm text-slate-400">
                {alert.source}
              </td>

              <td className="p-3">
                <span
                  className={`px-2.5 py-1 rounded-md text-xs ${severityStyle(
                    alert.severity
                  )}`}
                >
                  {alert.severity}
                </span>
              </td>

              <td className="p-3 text-sm text-slate-400">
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
    <div className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row">
      {/* SIDEBAR */}

      <aside className="w-full md:w-60 md:min-h-screen bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-3 md:p-4 flex flex-col shrink-0">
        <div className="flex items-center gap-3 mb-4 md:mb-6">
          <div className="bg-cyan-500 rounded-xl p-2.5 text-xl">
            🛡️
          </div>

          <div>
            <h1 className="font-bold text-lg">CyberSentinel</h1>
            <p className="text-xs text-slate-400">
              Intelligent Threat Monitoring
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 font-semibold mb-2 px-2">
          MAIN MENU
        </p>

        <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
          {navigation.map((item) => (
            <button
              key={item}
              onClick={() => changePage(item)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm whitespace-nowrap transition ${
                activePage === item
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{icons[item]}</span>
              {item}
            </button>
          ))}
        </nav>

        <div className="hidden md:block mt-auto pt-5">
          <div className="bg-slate-800 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              <p className="text-sm font-medium">System Online</p>
            </div>

            <p className="text-xs text-slate-400 mt-1">
              All monitoring services running
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 min-w-0 p-3 sm:p-4 lg:p-6">
        {/* HEADER */}

        <header className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">
              {activePage}
            </h2>

            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Welcome to your security monitoring dashboard.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 bg-green-500/10 text-green-400 px-3 py-2 rounded-lg text-xs">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              Monitoring Active
            </div>

            <span className="bg-slate-800 text-cyan-400 px-3 py-2 rounded-lg text-xs">
              {activeRole}
            </span>

            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg text-xs"
            >
              Logout
            </button>
          </div>
        </header>

        {/* OVERVIEW PAGE */}

        {activePage === "Overview" && (
          <section className="space-y-4">
            {/* STATISTICS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-4"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-slate-400">
                      {stat.title}
                    </p>

                    <span className="text-xl">{stat.icon}</span>
                  </div>

                  <h3 className="text-2xl font-bold mt-3">
                    {stat.value}
                  </h3>

                  <p className="text-xs text-cyan-400 mt-1">
                    {stat.change}
                  </p>
                </div>
              ))}
            </div>

            {/* RECENT ALERTS */}

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex justify-between items-center gap-2 mb-3">
                <div>
                  <h3 className="font-semibold">
                    Recent Security Alerts
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Latest detected security events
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
            </div>

            {/* ATTACK TIMELINE */}

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h3 className="font-semibold mb-4">
                Recent Attack Timeline
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {timeline.map((event) => (
                  <div
                    key={event.time}
                    className="bg-slate-800 rounded-lg p-3"
                  >
                    <p className="text-xs text-slate-400">
                      {event.time}
                    </p>

                    <p className={`text-sm font-semibold mt-2 ${event.color}`}>
                      {event.event}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* LIVE ALERTS PAGE */}

        {activePage === "Live Alerts" && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h3 className="font-semibold mb-1">
              Live Security Alerts
            </h3>

            <p className="text-xs text-slate-400 mb-4">
              Monitor detected security events and their severity.
            </p>

            <AlertTable data={alerts} />

            <p className="text-xs text-slate-500 mt-3">
              Sample alerts for frontend demonstration.
            </p>
          </section>
        )}

        {/* UPLOAD LOGS PAGE */}

        {activePage === "Upload Logs" && activeRole === "Analyst" && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-lg font-bold text-cyan-400">
              Upload Security Logs
            </h3>

            <p className="text-sm text-slate-400 mt-1 mb-5">
              Select a security log file for threat investigation.
            </p>

            <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 sm:p-8 text-center">
              <div className="text-4xl mb-3">📁</div>

              <p className="font-semibold">
                Choose your security log file
              </p>

              <input
                type="file"
                accept=".log,.txt,.csv,.json"
                onChange={(e) =>
                  setSelectedFile(e.target.files[0] || null)
                }
                className="block w-full max-w-xs mx-auto mt-4 text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-slate-950 file:font-semibold"
              />

              {selectedFile && (
                <p className="text-sm text-green-400 mt-4 break-all">
                  Selected: {selectedFile.name}
                </p>
              )}

              <p className="text-xs text-slate-500 mt-4">
                Supported formats: LOG, TXT, CSV, JSON
              </p>
            </div>

            <p className="text-xs text-slate-500 mt-4">
              File selection is currently a frontend demonstration.
              Backend upload and AI analysis will be integrated later.
            </p>
          </section>
        )}

        {/* ATTACK TIMELINE PAGE */}

        {activePage === "Attack Timeline" && activeRole === "Analyst" && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-lg font-bold text-cyan-400">
              Attack Timeline Investigation
            </h3>

            <p className="text-sm text-slate-400 mt-1 mb-5">
              Follow suspicious events in chronological order.
            </p>

            <div className="space-y-4">
              {timeline.map((event, index) => (
                <div key={event.time} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full bg-cyan-400"></div>

                    {index !== timeline.length - 1 && (
                      <div className="w-0.5 flex-1 min-h-10 bg-slate-700"></div>
                    )}
                  </div>

                  <div className="bg-slate-800 rounded-lg p-3 flex-1 mb-1">
                    <p className="text-xs text-slate-400">
                      {event.time}
                    </p>

                    <h4 className={`font-semibold text-sm mt-1 ${event.color}`}>
                      {event.event}
                    </h4>

                    <p className="text-xs text-slate-400 mt-1">
                      Suspicious security event detected.
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4">
              <h4 className="text-sm text-cyan-400 font-semibold">
                AI Correlation
              </h4>

              <p className="text-sm text-slate-300 mt-1">
                Related security events will be connected using NetworkX
                graph analysis in the AI service.
              </p>
            </div>
          </section>
        )}

        {/* THREAT ANALYSIS PAGE */}

        {activePage === "Threat Analysis" && activeRole === "Analyst" && (
          <section>
            <h3 className="text-lg font-bold text-cyan-400 mb-1">
              AI Threat Analysis
            </h3>

            <p className="text-sm text-slate-400 mb-4">
              Understand suspicious activities and why they were flagged.
            </p>

            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.event}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <h4 className="font-semibold text-sm">
                      {alert.event}
                    </h4>

                    <span
                      className={`px-2.5 py-1 rounded-md text-xs ${severityStyle(
                        alert.severity
                      )}`}
                    >
                      {alert.severity}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-2">
                    Source IP: {alert.source}
                  </p>

                  <div className="bg-slate-800 rounded-lg p-3 mt-3">
                    <p className="text-xs text-cyan-400 font-semibold mb-1">
                      WHY WAS THIS FLAGGED?
                    </p>

                    <p className="text-sm text-slate-300">
                      {alert.explanation}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500 mt-4">
              Explanations are demonstration text. Actual AI-generated
              explanations will come from the Python AI service.
            </p>
          </section>
        )}

        {/* ADMIN USER MANAGEMENT */}

        {activePage === "User Management" && activeRole === "Admin" && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-lg font-bold text-cyan-400 mb-1">
              User Management
            </h3>

            <p className="text-sm text-slate-400 mb-4">
              Manage users and their platform roles.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[450px]">
                <thead>
                  <tr className="text-xs text-slate-500 border-b border-slate-800">
                    <th className="py-3">USER</th>
                    <th className="py-3">ROLE</th>
                    <th className="py-3">STATUS</th>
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

                      <td className="py-4 text-cyan-400">
                        {user[1]}
                      </td>

                      <td className="py-4 text-green-400">
                        ● {user[2]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-500 mt-4">
              Demo user records. Real user management will use the backend database.
            </p>
          </section>
        )}

        {/* SETTINGS PAGE */}

        {activePage === "Settings" && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-lg font-bold text-cyan-400">
              Dashboard Settings
            </h3>

            <p className="text-sm text-slate-400 mt-1 mb-4">
              CyberSentinel platform information.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              <div className="bg-slate-800 rounded-lg p-4">
                <p className="text-xs text-slate-400">
                  Current Role
                </p>

                <p className="text-sm text-cyan-400 font-semibold mt-2">
                  {activeRole}
                </p>
              </div>

              <div className="bg-slate-800 rounded-lg p-4">
                <p className="text-xs text-slate-400">
                  Monitoring Status
                </p>

                <p className="text-sm text-green-400 font-semibold mt-2">
                  ● Active (Demo)
                </p>
              </div>

              <div className="bg-slate-800 rounded-lg p-4 sm:col-span-2 xl:col-span-1">
                <p className="text-xs text-slate-400">
                  Platform
                </p>

                <p className="text-sm text-slate-300 font-semibold mt-2">
                  CyberSentinel – Intelligent Threat Monitoring
                </p>
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}

        <footer className="text-center text-xs text-slate-600 mt-6 pb-2">
          CyberSentinel | Intelligent Threat Monitoring
        </footer>
      </main>
    </div>
  );
}

export default App;
