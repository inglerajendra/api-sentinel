import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";

const incidents = [
  {
    id: 1,
    title: "Payment API is down",
    monitor: "Payment API",
    time: "10 minutes ago",
    status: "Open",
    icon: AlertCircle,
    color: "text-red-400",
    badge: "bg-red-500/10 text-red-400",
  },
  {
    id: 2,
    title: "High response time detected",
    monitor: "Users API",
    time: "35 minutes ago",
    status: "Investigating",
    icon: AlertTriangle,
    color: "text-amber-400",
    badge: "bg-amber-500/10 text-amber-400",
  },
  {
    id: 3,
    title: "Auth API recovered",
    monitor: "Auth API",
    time: "1 hour ago",
    status: "Resolved",
    icon: CheckCircle2,
    color: "text-emerald-400",
    badge: "bg-emerald-500/10 text-emerald-400",
  },
];

const RecentIncidents = () => {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#172338]">
      <div className="border-b border-slate-800 p-5">
        <h2 className="font-semibold text-white">Recent Incidents</h2>

        <p className="mt-1 text-sm text-slate-400">
          Latest API issues and recovery events
        </p>
      </div>

      <div className="divide-y divide-slate-800">
        {incidents.map((incident) => {
          const Icon = incident.icon;

          return (
            <div
              key={incident.id}
              className="flex items-start gap-3 p-5 transition-colors hover:bg-slate-800/30"
            >
              <Icon
                size={20}
                className={`mt-0.5 shrink-0 ${incident.color}`}
                aria-hidden="true"
              />

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-white">
                  {incident.title}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {incident.monitor} · {incident.time}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${incident.badge}`}
              >
                {incident.status}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default RecentIncidents;
