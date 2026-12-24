import { Activity } from "lucide-react";

const monitors = [
  {
    id: 1,
    name: "Users API",
    endpoint: "https://api.example.com/users",
    status: "Operational",
    responseTime: "124 ms",
    uptime: "99.98%",
  },
  {
    id: 2,
    name: "Payment API",
    endpoint: "https://api.example.com/payments",
    status: "Degraded",
    responseTime: "890 ms",
    uptime: "98.45%",
  },
  {
    id: 3,
    name: "Auth API",
    endpoint: "https://api.example.com/auth",
    status: "Operational",
    responseTime: "98 ms",
    uptime: "99.99%",
  },
  {
    id: 4,
    name: "Notification API",
    endpoint: "https://api.example.com/notifications",
    status: "Down",
    responseTime: "Timeout",
    uptime: "95.20%",
  },
];

const statusStyles = {
  Operational: "bg-emerald-500/10 text-emerald-400",
  Degraded: "bg-amber-500/10 text-amber-400",
  Down: "bg-red-500/10 text-red-400",
};

const MonitorOverview = () => {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#172338]">
      <div className="flex items-center gap-3 border-b border-slate-800 p-5">
        <Activity size={20} className="text-blue-400" />
        <div>
          <h2 className="font-semibold text-white">API Health Overview</h2>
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
              <th className="px-5 py-4 font-medium">Uptime</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {monitors.map((monitor) => (
              <tr
                key={monitor.id}
                className="transition-colors hover:bg-slate-800/30"
              >
                <td className="px-5 py-4">
                  <p className="font-medium text-white">{monitor.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {monitor.endpoint}
                  </p>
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

                <td className="px-5 py-4 text-slate-300">{monitor.uptime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default MonitorOverview;
