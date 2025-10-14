"use client";

import * as React from "react";
import {
  Card,
  Metric,
  Text,
  Title,
  Grid,
  AreaChart,
  DonutChart,
  BarList,
} from "@tremor/react";

type Monthly = { month: string; pageviews: number; visitors: number };
type TopPage = { path: string; views: number };
type CountryItem = { country: string; views: number };
type Summary = {
  totalPageviews: number;
  uniqueVisitors30d: number;
  views30d: number;
};

function numberFmt(n: number) {
  return n.toLocaleString("fr-FR");
}

// Pretty name for country codes
const regionNames =
  typeof Intl !== "undefined"
    ? new Intl.DisplayNames(["fr"], { type: "region" })
    : null;

function codeToName(code: string) {
  if (!code || code === "??" || code === "OTHER") return "Inconnu";
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

export default function AnalyticsTremor({
  summary,
  monthly,
  topPages,
  countries,
}: {
  summary: Summary;
  monthly: Monthly[];
  topPages: TopPage[];
  countries: CountryItem[];
}) {
  const topPagesItems = React.useMemo(
    () =>
      topPages.map((p) => ({
        name: p.path,
        value: Number(p.views ?? 0),
      })),
    [topPages],
  );

  const countryDonut = React.useMemo(
    () =>
      countries.map((c) => ({
        name: codeToName(c.country),
        value: Number(c.views ?? 0),
      })),
    [countries],
  );

  return (
    <Grid numItemsSm={1} numItemsLg={3} className="gap-6">
      {/* KPIs */}
      <Card decoration="top" decorationColor="emerald">
        <Text>Pages vues (total)</Text>
        <Metric>{numberFmt(summary.totalPageviews)}</Metric>
      </Card>

      <Card decoration="top" decorationColor="emerald">
        <Text>Visiteurs uniques (30j)</Text>
        <Metric>{numberFmt(summary.uniqueVisitors30d)}</Metric>
      </Card>

      <Card decoration="top" decorationColor="emerald">
        <Text>Pages vues (30j)</Text>
        <Metric>{numberFmt(summary.views30d)}</Metric>
      </Card>

      {/* Monthly area chart */}
      <Card className="col-span-2" decoration="top" decorationColor="emerald">
        <Title>Trafic mensuel</Title>
        <Text className="mt-1 text-sm text-muted-foreground">
          Pages vues &amp; visiteurs uniques (6 derniers mois)
        </Text>
        <AreaChart
          className="mt-6 h-64"
          data={monthly}
          index="month"
          categories={["pageviews", "visitors"]} // keys in your data
          colors={["emerald", "teal"]}
          valueFormatter={(v: number) => numberFmt(Number(v))}
          showYAxis
          showLegend
        />
      </Card>

      {/* Top pages */}
      <Card decoration="top" decorationColor="emerald">
        <Title>Top pages (30j)</Title>
        <BarList
          className="mt-4"
          data={topPagesItems}
          valueFormatter={(v: number) => numberFmt(Number(v))}
        />
      </Card>

      {/* Country donut */}
      <Card className="col-span-2" decoration="top" decorationColor="emerald">
        <Title>Audience par pays (30j)</Title>
        <DonutChart
          className="mt-6 h-64"
          data={countryDonut}
          index="name"
          category="value"
          valueFormatter={(v: number) => numberFmt(Number(v))}
          colors={["emerald", "teal", "cyan", "lime", "violet", "rose"]}
        />
      </Card>
    </Grid>
  );
}
