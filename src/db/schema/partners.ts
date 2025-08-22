import { mysqlTable, varchar, json } from "drizzle-orm/mysql-core";

export const partners = mysqlTable("partners", {
  partnerId: varchar("partner_id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  website: varchar("website", { length: 512 }),
  logo: varchar("logo_path",{length: 512}),
});
