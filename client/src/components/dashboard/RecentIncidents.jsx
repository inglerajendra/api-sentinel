
import { useEffect, useState } from "react";

import {
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import api from "../../services/api";

const formatTimeAgo = (date) => {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (!Number.isFinite(seconds)) return "Unknown time";
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const RecentIncidents = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecentIncidents = async () => {
      try {
        const response = await api.get("/monitors/dashboard/stats");

        setIncidents(response.data.recentIncidents);
      } catch (error) {
        console.error("Recent incidents error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load recent incidents."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecentIncidents();
  }, []);

  return (
    <section className="rounded-xl border border-slate-800 bg-[#172338]">
      <div className="border-b border-slate-800 p-5">
        <h2 className="font-semibold text-white">
          Recent Incidents
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Latest API issues and recovery events
        </p>
      </div>

      <div className="divide-y divide-slate-800">
        {loading ? (
          <p className="p-5 text-center text-sm text-slate-400">
            Loading incidents...
          </p>
        ) : error ? (
          <p className="p-5 text-center text-sm text-red-400">
            {error}
          </p>
        ) : incidents.length === 0 ? (
          <p className="p-5 text-center text-sm text-slate-400">
            No incidents found. Your APIs are looking good!
          </p>
        ) : (
          incidents.map((incident) => {
            const isOpen = incident.status === "open";

            const Icon = isOpen
              ? AlertCircle
              : CheckCircle2;

            const color = isOpen
              ? "text-red-400"
              : "text-emerald-400";

            const badge = isOpen
              ? "bg-red-500/10 text-red-400"
              : "bg-emerald-500/10 text-emerald-400";

            const title = isOpen
              ? `${incident.monitor_name} is down`
              : `${incident.monitor_name} recovered`;

            return (
              <div
                key={incident.id}
                className="flex items-start gap-3 p-5 transition-colors hover:bg-slate-800/30"
              >
                <Icon
                  size={20}
                  className={`mt-0.5 shrink-0 ${color}`}
                  aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-medium text-white">
                    {title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {incident.error_message || "No error details"} ·{" "}
                    {formatTimeAgo(
                      isOpen
                        ? incident.started_at
                        : incident.resolved_at
                    )}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${badge}`}
                >
                  {isOpen ? "Open" : "Resolved"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default RecentIncidents;
