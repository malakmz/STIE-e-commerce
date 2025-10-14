// src/lib/analytics.ts
import { getDb } from "@/db";
import { analyticsPageViews } from "@/db/schema/analytics";
import { sql, desc, gte, and, isNotNull } from "drizzle-orm";

/* =========================
   Types (helpful in TS/JS)
   ========================= */
export type Summary = {
  totalPageviews: number;
  uniqueVisitors30d: number;
  views30d: number;
  topPages30d: { path: string; views: number }[];
};

export type MonthlyPoint = {
  month: string; // "YYYY-MM"
  pageviews: number;
  visitors: number;
};

export type TopPage = { path: string; views: number };
export type CountryItem = { country: string; views: number };

/* =========================
   Helpers
   ========================= */
function monthsRange(lastN: number) {
  const out: string[] = [];
  const now = new Date();
  for (let i = lastN - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push(ym);
  }
  return out;
}

/* =========================
   Summary KPIs + top pages
   ========================= */
export async function getAnalyticsSummary(): Promise<Summary> {
  const db = await getDb();
  const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [{ totalPageviews }] = await db
    .select({ totalPageviews: sql<number>`COUNT(*)` })
    .from(analyticsPageViews);

  const [{ uniqueVisitors30d }] = await db
    .select({
      uniqueVisitors30d: sql<number>`COUNT(DISTINCT ${analyticsPageViews.visitorHash})`,
    })
    .from(analyticsPageViews)
    .where(gte(analyticsPageViews.ts, since30));

  const [{ views30d }] = await db
    .select({ views30d: sql<number>`COUNT(*)` })
    .from(analyticsPageViews)
    .where(gte(analyticsPageViews.ts, since30));

  const topPages30d = await db
    .select({
      path: analyticsPageViews.path,
      views: sql<number>`COUNT(*)`,
    })
    .from(analyticsPageViews)
    .where(gte(analyticsPageViews.ts, since30))
    .groupBy(analyticsPageViews.path)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(5);

  return { totalPageviews, uniqueVisitors30d, views30d, topPages30d };
}

/* =========================================
   Monthly time series (fills missing months)
   ========================================= */
export async function getMonthlyTimeseries(months = 6): Promise<MonthlyPoint[]> {
  const db = await getDb();
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const rows = await db
    .select({
      ym: sql<string>`DATE_FORMAT(${analyticsPageViews.ts}, '%Y-%m')`,
      pageviews: sql<number>`COUNT(*)`,
      visitors: sql<number>`COUNT(DISTINCT ${analyticsPageViews.visitorHash})`,
    })
    .from(analyticsPageViews)
    .where(gte(analyticsPageViews.ts, start))
    .groupBy(sql`DATE_FORMAT(${analyticsPageViews.ts}, '%Y-%m')`)
    .orderBy(sql`DATE_FORMAT(${analyticsPageViews.ts}, '%Y-%m')`);

  const byYM = new Map(rows.map((r) => [r.ym, r]));
  const monthsList = monthsRange(months);

  return monthsList.map((ym) => ({
    month: ym,
    pageviews: byYM.get(ym)?.pageviews ?? 0,
    visitors: byYM.get(ym)?.visitors ?? 0,
  }));
}

/* =========================================
   Convenience wrappers used by UI components
   ========================================= */
export async function getTrafficByMonth(nMonths = 6) {
  return getMonthlyTimeseries(nMonths);
}

export async function getTopPages(limit = 10, sinceDays = 30): Promise<TopPage[]> {
  const db = await getDb();
  const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);

  return db
    .select({
      path: analyticsPageViews.path,
      views: sql<number>`COUNT(*)`,
    })
    .from(analyticsPageViews)
    .where(gte(analyticsPageViews.ts, since))
    .groupBy(analyticsPageViews.path)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(limit);
}

export function getTopPages30d(limit = 6) {
  return getTopPages(limit, 30);
}

/* =========================================
   Country breakdown helpers
   ========================================= */
export async function getByCountry(sinceDays = 30): Promise<CountryItem[]> {
  const db = await getDb();
  const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);

  return db
    .select({
      // force a non-null string at the SQL layer
      country: sql<string>`COALESCE(${analyticsPageViews.country}, '??')`,
      views: sql<number>`COUNT(*)`,
    })
    .from(analyticsPageViews)
    .where(and(gte(analyticsPageViews.ts, since), isNotNull(analyticsPageViews.country)))
    .groupBy(analyticsPageViews.country)
    .orderBy(desc(sql`COUNT(*)`));
}


/**
 * Buckets lesser countries into "OTHER" and reports totals.
 * Returns:
 * {
 *   total: number,
 *   distinctCountries: number,
 *   data: [{ country: "FR", views: 123 }, { country: "OTHER", views: 56 }]
 * }
 */
export async function getCountryBreakdown(
  opts: { days?: number; limit?: number } = {}
): Promise<{ total: number; distinctCountries: number; data: CountryItem[] }> {
  const days = opts.days ?? 30;
  const limit = opts.limit ?? 8;
  const db = await getDb();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const rows = await db
    .select({
      country: analyticsPageViews.country,
      views: sql<number>`COUNT(*)`,
    })
    .from(analyticsPageViews)
    .where(gte(analyticsPageViews.ts, since))
    .groupBy(analyticsPageViews.country)
    .orderBy(desc(sql`COUNT(*)`));

  const items = rows
    .map((r) => ({
      country: r.country ?? "??",
      views: Number((r as any).views ?? 0),
    }))
    .sort((a, b) => b.views - a.views);

  const top = items.slice(0, limit);
  const other = items.slice(limit).reduce((sum, x) => sum + x.views, 0);
  if (other > 0) top.push({ country: "OTHER", views: other });

  const total = items.reduce((s, x) => s + x.views, 0);
  const distinctCountries = new Set(
    items.map((i) => i.country).filter((c) => c !== "??" && c !== "OTHER")
  ).size;

  return { total, distinctCountries, data: top };
}

export async function getCountries30d(limit = 10) {
  const breakdown = await getCountryBreakdown({ days: 30, limit });
  return breakdown.data;
}
