// components/analytics/traffic-line-chart.tsx
"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const emerald = "#10B981";
const emeraldDark = "#059669";

export function TrafficLineChart({
  data,
}: {
  data: { month: string; pageviews: number; visitors: number }[];
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="month" tick={{ fill: "#475569" }} />
          <YAxis tick={{ fill: "#475569" }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="pageviews" stroke={emerald} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="visitors" stroke={emeraldDark} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
