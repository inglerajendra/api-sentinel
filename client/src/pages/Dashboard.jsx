
import { useEffect, useState } from "react";

import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import MonitorOverview from "../components/dashboard/MonitorOverview";
import RecentIncidents from "../components/dashboard/RecentIncidents";
import ResponseTimeChart from "../components/dashboard/ResponseTimeChart.jsx";

import api from "../services/api";

const Dashboard = () => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await api.get("/monitors/dashboard/stats");

        setDashboardStats(response.data.stats);
      } catch (error) {
        console.error("Dashboard stats error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const stats = [
    {
      title: "Total Monitors",
      value: dashboardStats
        ? String(dashboardStats.totalMonitors)
        : "...",
      description: "All registered APIs",
      icon: Activity,
      color: "bg-blue-500/10 text-blue-400",
    },
    {
      title: "Operational",
      value: dashboardStats
        ? String(dashboardStats.operationalMonitors)
        : "...",
      description: "Currently healthy",
      icon: CheckCircle2,
      color: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "Degraded",
      value: dashboardStats
        ? String(dashboardStats.degradedMonitors)
        : "...",
      description: "Needs attention",
      icon: AlertTriangle,
      color: "bg-amber-500/10 text-amber-400",
    },
    {
      title: "Active Incidents",
      value: dashboardStats
        ? String(dashboardStats.openIncidents)
        : "...",
      description: "Requires investigation",
      icon: AlertCircle,
      color: "bg-red-500/10 text-red-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>

        <p className="mt-1 text-sm text-slate-400">
          Here's what's happening with your APIs today.
        </p>
      </div>

      {/* Statistics */}
      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <section
        aria-label="API monitoring statistics"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      {/* Response Time Analytics */}
      <ResponseTimeChart />

      {/* Monitor and Incident Sections */}
      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-5">
        <div className="2xl:col-span-3">
          <MonitorOverview />
        </div>

        <div className="2xl:col-span-2">
          <RecentIncidents />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
