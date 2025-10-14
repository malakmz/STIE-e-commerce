// components/analytics/top-pages-bar.tsx
"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const emerald = "#10B981";

export function TopPagesBar({
  data,
  maxLabel = 28,
}: {
  data: { path: string; views: number }[];
  maxLabel?: number;
}) {
  const shaped = data.map((d) => ({
    ...d,
    label: d.path.length > maxLabel ? d.path.slice(0, maxLabel - 1) + "…" : d.path,
  }));

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={shaped} margin={{ left: 12, right: 12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="label" tick={{ fill: "#475569" }} />
          <YAxis tick={{ fill: "#475569" }} />
          <Tooltip />
          <Bar dataKey="views" fill={emerald} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
