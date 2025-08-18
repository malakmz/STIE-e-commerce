import { mysqlTable, varchar, json } from "drizzle-orm/mysql-core";

export const admins = mysqlTable("admins", {
  adminId: varchar("admin_id", { length: 36 }).primaryKey(),
  username: varchar("username", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  profileImg: json("profile_img").$type<string[]>().default([]),
});
