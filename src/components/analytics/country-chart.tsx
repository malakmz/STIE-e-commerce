"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

type CountryDatum = { country: string; views: number };

export default function CountryChart({
  data,
  locale = "fr",
}: {
  data: CountryDatum[];
  locale?: string;
}) {
  // Map ISO A2 → localized name
  const regionNames =
    typeof Intl !== "undefined" && (Intl as any).DisplayNames
      ? new Intl.DisplayNames([locale], { type: "region" })
      : null;

  const rows = data.map((d) => ({
    code: d.country,
    name:
      d.country === "??"
        ? "Inconnu"
        : d.country === "OTHER"
        ? "Autres"
        : (regionNames?.of(d.country) as string) || d.country,
    views: d.views,
  }));

  if (!rows.length) {
    return (
      <div className="h-64 grid place-items-center text-sm text-muted-foreground">
        Aucune donnée pour la période.
      </div>
    );
  }

  const palette = [
    "#10B981",
    "#34D399",
    "#6EE7B7",
    "#A7F3D0",
    "#059669",
    "#047857",
    "#065F46",
    "#D1FAE5",
  ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 8, left: 8, bottom: 32 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" angle={-25} textAnchor="end" height={50} interval={0} />
          <YAxis />
          <Tooltip formatter={(v) => [v as number, "Vues"]} />
          <Bar dataKey="views" radius={[6, 6, 0, 0]}>
            {rows.map((_, i) => (
              <Cell key={i} fill={palette[i % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
