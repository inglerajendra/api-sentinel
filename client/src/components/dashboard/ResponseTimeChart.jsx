import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const responseTimeData = [
  { time: "09:00", responseTime: 120 },
  { time: "10:00", responseTime: 145 },
  { time: "11:00", responseTime: 110 },
  { time: "12:00", responseTime: 180 },
  { time: "13:00", responseTime: 155 },
  { time: "14:00", responseTime: 210 },
  { time: "15:00", responseTime: 135 },
  { time: "16:00", responseTime: 165 },
];

const ResponseTimeChart = () => {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#172338] p-5">
      <div className="mb-6">
        <h2 className="font-semibold text-white">Response Time Analytics</h2>

        <p className="mt-1 text-sm text-slate-400">
          Average API response time over the last 8 hours
        </p>
      </div>

      <div className="h-72 w-full">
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
              width={45}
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
              dot={false}
              activeDot={{ r: 5, fill: "#3B82F6" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default ResponseTimeChart;
