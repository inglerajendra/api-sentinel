import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  AlertTriangle,
  Settings,
  ShieldCheck,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Monitors",
    icon: Activity,
    path: "/monitors",
  },
  {
    name: "Incidents",
    icon: AlertTriangle,
    path: "/incidents",
  },
  {
    name: "Settings",
    icon: Settings,
    path: "/settings",
  },
];

const Sidebar = () => {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-[#111827] px-5 py-6">
      {/* Brand */}
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-lg bg-blue-600 p-2">
          <ShieldCheck size={22} className="text-white" />
        </div>

        <h1 className="text-xl font-bold text-white">API Sentinel</h1>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 space-y-2">
        {menuItems.map(({ name, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={19} aria-hidden="true" />
            {name}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 pt-5">
        <p className="text-xs text-slate-500">API Sentinel v1.0</p>
      </div>
    </aside>
  );
};

export default Sidebar;
