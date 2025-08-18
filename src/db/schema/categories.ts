import { mysqlTable, varchar, json, index } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { products } from "./products";

export const categories = mysqlTable("categories", {
  categoryId: varchar("category_id", { length: 36 }).primaryKey(),
  categoryName: varchar("category_name", { length: 255 }).notNull(),
  categoryImage: json("category_image").$type<string[]>().default([]),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));
