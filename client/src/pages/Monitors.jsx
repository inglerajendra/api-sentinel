import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  X,
  Clock3,
  Globe,
} from "lucide-react";

const initialMonitors = [
  {
    id: 1,
    name: "Users API",
    endpoint: "https://api.example.com/users",
    method: "GET",
    status: "Operational",
    responseTime: "124 ms",
    interval: "5 minutes",
  },
  {
    id: 2,
    name: "Payment API",
    endpoint: "https://api.example.com/payments",
    method: "GET",
    status: "Degraded",
    responseTime: "890 ms",
    interval: "5 minutes",
  },
  {
    id: 3,
    name: "Auth API",
    endpoint: "https://api.example.com/auth",
    method: "GET",
    status: "Operational",
    responseTime: "98 ms",
    interval: "1 minute",
  },
  {
    id: 4,
    name: "Notification API",
    endpoint: "https://api.example.com/notifications",
    method: "GET",
    status: "Down",
    responseTime: "Timeout",
    interval: "10 minutes",
  },
];

const statusStyles = {
  Operational: "bg-emerald-500/10 text-emerald-400",
  Degraded: "bg-amber-500/10 text-amber-400",
  Down: "bg-red-500/10 text-red-400",
  Pending: "bg-slate-500/10 text-slate-400",
};

const Monitors = () => {
  const [monitors, setMonitors] = useState(initialMonitors);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const operationalCount = monitors.filter(
    (monitor) => monitor.status === "Operational",
  ).length;

  const degradedCount = monitors.filter(
    (monitor) => monitor.status === "Degraded",
  ).length;

  const downCount = monitors.filter(
    (monitor) => monitor.status === "Down",
  ).length;

  const filteredMonitors = monitors.filter((monitor) => {
    const search = searchTerm.toLowerCase();

    return (
      monitor.name.toLowerCase().includes(search) ||
      monitor.endpoint.toLowerCase().includes(search)
    );
  });

  const handleAddMonitor = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const newMonitor = {
      id: Date.now(),
      name: formData.get("name").trim(),
      endpoint: formData.get("endpoint").trim(),
      method: formData.get("method"),
      status: "Pending",
      responseTime: "Not checked",
      interval: formData.get("interval"),
    };

    setMonitors((currentMonitors) => [...currentMonitors, newMonitor]);

    setIsModalOpen(false);
    event.currentTarget.reset();
  };

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">All Monitors</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage and track the health of your API endpoints.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500"
        >
          <Plus size={18} />
          Add Monitor
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Monitors</p>
            <Activity className="text-blue-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">
            {monitors.length}
          </h2>
          <p className="mt-2 text-sm text-slate-500">Registered endpoints</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Operational</p>
            <CheckCircle2 className="text-emerald-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">
            {operationalCount}
          </h2>
          <p className="mt-2 text-sm text-slate-500">Healthy endpoints</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Degraded</p>
            <AlertTriangle className="text-amber-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">
            {degradedCount}
          </h2>
          <p className="mt-2 text-sm text-slate-500">Needs attention</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Down</p>
            <X className="text-red-400" size={21} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-white">{downCount}</h2>
          <p className="mt-2 text-sm text-slate-500">Unavailable endpoints</p>
        </div>
      </section>

      {/* Monitors table */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#172338]">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-white">Monitor List</h2>
            <p className="mt-1 text-sm text-slate-400">
              All your registered API endpoints
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2">
            <Search size={17} className="text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search monitors..."
              aria-label="Search monitors"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500 sm:w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-800/40 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4 font-medium">Monitor</th>
                <th className="px-5 py-4 font-medium">Method</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Response Time</th>
                <th className="px-5 py-4 font-medium">Check Interval</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {filteredMonitors.map((monitor) => (
                <tr
                  key={monitor.id}
                  className="transition-colors hover:bg-slate-800/30"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Globe size={19} className="shrink-0 text-blue-400" />
                      <div>
                        <p className="font-medium text-white">{monitor.name}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {monitor.endpoint}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-md bg-slate-700/60 px-2 py-1 text-xs font-medium text-slate-300">
                      {monitor.method}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[monitor.status]}`}
                    >
                      {monitor.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-300">
                    {monitor.responseTime}
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 text-slate-300">
                      <Clock3 size={15} className="text-slate-500" />
                      {monitor.interval}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredMonitors.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    No monitors found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Monitor Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-monitor-title"
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#172338] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2
                  id="add-monitor-title"
                  className="text-lg font-semibold text-white"
                >
                  Add New Monitor
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Register an API endpoint to monitor.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddMonitor} className="space-y-5">
              <div>
                <label
                  htmlFor="monitor-name"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Monitor Name
                </label>
                <input
                  id="monitor-name"
                  name="name"
                  type="text"
                  required
                  maxLength={60}
                  placeholder="e.g. Users API"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="monitor-endpoint"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  API Endpoint URL
                </label>
                <input
                  id="monitor-endpoint"
                  name="endpoint"
                  type="url"
                  required
                  placeholder="https://api.example.com/health"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="monitor-method"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    HTTP Method
                  </label>
                  <select
                    id="monitor-method"
                    name="method"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="monitor-interval"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Check Interval
                  </label>
                  <select
                    id="monitor-interval"
                    name="interval"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="1 minute">1 minute</option>
                    <option value="5 minutes">5 minutes</option>
                    <option value="10 minutes">10 minutes</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-700 pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500"
                >
                  Add Monitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Monitors;
