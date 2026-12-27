
import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import api from "../../services/api";

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const ResponseTimeChart = () => {
  const [responseTimeData, setResponseTimeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResponseTimeHistory = async () => {
      try {
        const response = await api.get(
          "/monitors/dashboard/response-time"
        );

        const formattedData = response.data.responseTimeHistory.map(
          (item) => ({
            time: formatTime(item.time),
            responseTime: item.responseTime,
          })
        );

        setResponseTimeData(formattedData);
      } catch (error) {
        console.error("Response time history error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load response time history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResponseTimeHistory();
  }, []);

  return (
    <section className="rounded-xl border border-slate-800 bg-[#172338] p-5">
      <div className="mb-6">
        <h2 className="font-semibold text-white">
          Response Time Analytics
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Average API response time over the last 8 hours
        </p>
      </div>

      <div className="h-72 w-full">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Loading response time data...
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center text-sm text-red-400">
            {error}
          </div>
        ) : responseTimeData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No response time data available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={responseTimeData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                stroke="#94A3B8"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                stroke="#94A3B8"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={55}
                tickFormatter={(value) => `${value} ms`}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#F8FAFC",
                }}
                labelStyle={{ color: "#94A3B8" }}
                formatter={(value) => [`${value} ms`, "Response Time"]}
              />

              <Line
                type="monotone"
                dataKey="responseTime"
                stroke="#3B82F6"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#3B82F6" }}
                activeDot={{ r: 5, fill: "#3B82F6" }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
};

export default ResponseTimeChart;
