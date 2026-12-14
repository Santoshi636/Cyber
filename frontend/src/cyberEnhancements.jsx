
import React, { useMemo, useState } from "react";
import {
  ShieldAlert,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Search,
  X,
  Clock3,
  BrainCircuit,
  Wifi,
} from "lucide-react";

const getSeverity = (severity = "") =>
  String(severity).toLowerCase();

const severityStyles = {
  critical: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  medium: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  low: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="cyber-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-white">{value}</h2>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

export function CyberOverview({ alerts = [] }) {
  const critical = alerts.filter(
    (a) => getSeverity(a.severity) === "critical"
  ).length;

  const high = alerts.filter(
    (a) => getSeverity(a.severity) === "high"
  ).length;

  const uniqueSources = new Set(
    alerts.map((a) => a.source).filter(Boolean)
  ).size;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm text-cyan-400">SECURITY OVERVIEW</p>
        <h1 className="mt-1 text-2xl font-bold text-white">
          Threat Monitoring Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Monitor security events and review detected threats.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Alerts"
          value={alerts.length}
          subtitle="Events received"
          icon={Activity}
          color="bg-cyan-400/10 text-cyan-400"
        />

        <StatCard
          title="Critical Threats"
          value={critical}
          subtitle="Critical severity events"
          icon={ShieldAlert}
          color="bg-rose-400/10 text-rose-400"
        />

        <StatCard
          title="High-Risk Alerts"
          value={high}
          subtitle="High severity events"
          icon={AlertTriangle}
          color="bg-orange-400/10 text-orange-400"
        />

        <StatCard
          title="Unique Sources"
          value={uniqueSources}
          subtitle="Distinct event sources"
          icon={Wifi}
          color="bg-violet-400/10 text-violet-400"
        />
      </div>

      <div className="cyber-card p-5">
        <div className="flex items-center gap-2">
          <BrainCircuit className="text-violet-400" />
          <h2 className="font-semibold text-white">
            Security Intelligence
          </h2>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Review incoming alerts, investigate suspicious activity,
          and use Threat Analysis to request AI-powered insights.
          Dashboard statistics are calculated from the supplied alert data.
        </p>
      </div>
    </section>
  );
}

export function AlertCenter({ alerts = [] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dismissed, setDismissed] = useState([]);

  const visibleAlerts = useMemo(() => {
    return alerts.filter((alert, index) => {
      const id = alert._id || alert.id || `${alert.event}-${alert.time}-${index}`;

      if (dismissed.includes(id)) return false;

      const severity = getSeverity(alert.severity);
      const query = search.toLowerCase();

      const matchesSearch =
        String(alert.event || "").toLowerCase().includes(query) ||
        String(alert.source || "").toLowerCase().includes(query) ||
        String(alert.severity || "").toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" || severity === filter;

      return matchesSearch && matchesFilter;
    });
  }, [alerts, search, filter, dismissed]);

  const dismissAlert = (alert, index) => {
    const id = alert._id || alert.id || `${alert.event}-${alert.time}-${index}`;
    setDismissed((previous) => [...previous, id]);
  };

  return (
    <section className="cyber-card p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-lg font-bold text-white">Live Alerts</h2>
          <p className="mt-1 text-sm text-slate-400">
            Search and filter received security events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", "critical", "high", "medium", "low"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                filter === item
                  ? "bg-cyan-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-5">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search event, source or severity..."
          className="w-full rounded-xl border border-slate-700 bg-[#080f1f] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-cyan-400"
        />
      </div>

      <div className="mt-5 space-y-3">
        {visibleAlerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
            <CheckCircle2 className="mx-auto text-emerald-400" size={28} />
            <p className="mt-3 text-sm text-slate-300">
              No matching alerts found.
            </p>
          </div>
        ) : (
          visibleAlerts.map((alert, index) => {
            const severity = getSeverity(alert.severity);
            const originalIndex = alerts.indexOf(alert);

            return (
              <div
                key={alert._id || alert.id || `${alert.event}-${alert.time}-${index}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-700/70 bg-[#0b1426] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-100">
                    {alert.event || "Security event"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Source: {alert.source || "Not provided"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {alert.time || "Time unavailable"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                      severityStyles[severity] ||
                      "border-slate-600 bg-slate-700/30 text-slate-300"
                    }`}
                  >
                    {severity || "Unknown"}
                  </span>

                  <button
                    onClick={() => dismissAlert(alert, originalIndex)}
                    title="Dismiss from this view"
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Dismissed alerts are hidden from this component only; they are not
        deleted from the backend.
      </p>
    </section>
  );
}

export function AttackTimeline({ alerts = [] }) {
  const sortedAlerts = [...alerts].sort((a, b) => {
    return new Date(b.time || 0) - new Date(a.time || 0);
  });

  return (
    <section className="cyber-card p-5">
      <div className="flex items-center gap-2">
        <Clock3 className="text-cyan-400" />
        <h2 className="text-lg font-bold text-white">Attack Timeline</h2>
      </div>

      <p className="mt-1 text-sm text-slate-400">
        Security events arranged by their recorded time.
      </p>

      <div className="mt-6 space-y-5">
        {sortedAlerts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No events available for the timeline.
          </p>
        ) : (
          sortedAlerts.map((alert, index) => {
            const severity = getSeverity(alert.severity);
            const dotColor =
              severity === "critical"
                ? "bg-rose-400"
                : severity === "high"
                ? "bg-orange-400"
                : severity === "medium"
                ? "bg-amber-400"
                : "bg-cyan-400";

            return (
              <div
                key={alert._id || alert.id || `${alert.event}-${alert.time}-${index}`}
                className="relative flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <span className={`mt-1 h-3 w-3 rounded-full ${dotColor}`} />
                  {index !== sortedAlerts.length - 1 && (
                    <span className="mt-2 min-h-8 w-px flex-1 bg-slate-700" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pb-3">
                  <p className="font-medium text-white">
                    {alert.event || "Security event"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {alert.source || "Source unavailable"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {alert.time || "Time unavailable"}
                  </p>
                </div>

                <span className="text-xs capitalize text-slate-400">
                  {severity || "unknown"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
