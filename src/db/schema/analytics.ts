import { mysqlTable, varchar, datetime, index } from "drizzle-orm/mysql-core";

export const analyticsPageViews = mysqlTable(
  "analytics_page_views",
  {
    id: varchar("id", { length: 36 }).primaryKey(),        // uuid
    ts: datetime("ts").notNull(),                          // timestamp
    path: varchar("path", { length: 512 }).notNull(),
    referrer: varchar("referrer", { length: 512 }),
    ua: varchar("ua", { length: 255 }),
    country: varchar("country", { length: 2 }),            // optional
    visitorHash: varchar("visitor_hash", { length: 64 }).notNull(), // SHA-256 hex
  },
  (t) => ({
    tsIdx: index("idx_apv_ts").on(t.ts),
    pathIdx: index("idx_apv_path").on(t.path),
  })
);
