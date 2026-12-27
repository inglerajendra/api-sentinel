
import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

import api from "../../services/api";

const statusStyles = {
  operational: "bg-emerald-500/10 text-emerald-400",
  degraded: "bg-amber-500/10 text-amber-400",
  down: "bg-red-500/10 text-red-400",
  pending: "bg-slate-500/10 text-slate-400",
};

const MonitorOverview = () => {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMonitors = async () => {
      try {
        const response = await api.get("/monitors");
        setMonitors(response.data.monitors);
      } catch (error) {
        console.error("Monitor overview error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load monitors."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMonitors();
  }, []);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#172338]">
      <div className="flex items-center gap-3 border-b border-slate-800 p-5">
        <Activity size={20} className="text-blue-400" />

        <div>
          <h2 className="font-semibold text-white">
            API Health Overview
          </h2>

          <p className="text-sm text-slate-400">
            Current status of your monitored endpoints
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-800/40 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-4 font-medium">Monitor</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Response Time</th>
              <th className="px-5 py-4 font-medium">Method</th>
              <th className="px-5 py-4 font-medium">Interval</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-5 py-8 text-center text-slate-400"
                >
                  Loading monitors...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-5 py-8 text-center text-red-400"
                >
                  {error}
                </td>
              </tr>
            ) : monitors.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-5 py-8 text-center text-slate-400"
                >
                  No monitors found. Add a monitor to get started.
                </td>
              </tr>
            ) : (
              monitors.map((monitor) => {
                const status = monitor.status.toLowerCase();

                return (
                  <tr
                    key={monitor.id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {monitor.name}
                      </p>

                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {monitor.endpoint}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[status] ||
                          "bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {monitor.latest_response_time_ms !== null
                        ? `${monitor.latest_response_time_ms} ms`
                        : "Not checked"}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {monitor.method}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {monitor.interval_minutes} min
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default MonitorOverview;
