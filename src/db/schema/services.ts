import { mysqlTable, varchar, text, json } from "drizzle-orm/mysql-core";

export const services = mysqlTable("services", {
  serviceId: varchar("service_id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  image: json("image").$type<string[]>().default([]),
});
