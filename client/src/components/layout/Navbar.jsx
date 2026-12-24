import { useLocation } from "react-router-dom";
import { Bell, Search, User } from "lucide-react";

const pageTitles = {
  "/dashboard": {
    title: "Dashboard",
    description: "Monitor your APIs in real time",
  },
  "/monitors": {
    title: "Monitors",
    description: "Manage and monitor your API endpoints",
  },
  "/incidents": {
    title: "Incidents",
    description: "Track API failures and recovery events",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your account preferences",
  },
};

const Navbar = () => {
  const { pathname } = useLocation();

  const currentPage = pageTitles[pathname] ?? {
    title: "API Sentinel",
    description: "API monitoring platform",
  };

  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-800 bg-[#111827] px-8">
      {/* Page Information */}
      <div>
        <h2 className="text-xl font-semibold text-white">
          {currentPage.title}
        </h2>

        <p className="text-sm text-slate-400">{currentPage.description}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2">
          <Search size={18} className="text-slate-400" aria-hidden="true" />

          <input
            type="search"
            placeholder="Search..."
            aria-label="Search"
            className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative text-slate-400 transition-colors hover:text-white"
        >
          <Bell size={21} aria-hidden="true" />

          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-blue-500"
          />
        </button>

        <button
          type="button"
          aria-label="User profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 transition-colors hover:bg-blue-500"
        >
          <User size={19} className="text-white" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
