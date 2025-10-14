// src/components/analytics/analytics-section.tsx
import {
  getAnalyticsSummary,
  getMonthlyTimeseries,
  getTopPages,
  getCountryBreakdown,
} from "@/lib/analytics";
import AnalyticsTremor from "./analytics-tremor";

export default async function AnalyticsSection() {
  const [summary, monthly, topPages, countries] = await Promise.all([
    getAnalyticsSummary(),
    getMonthlyTimeseries(6),
    getTopPages(5, 30),
    getCountryBreakdown({ days: 30, limit: 8 }),
  ]);

  return (
    <AnalyticsTremor
      summary={summary}
      monthly={monthly}
      topPages={topPages}
      countries={countries.data}
    />
  );
}
