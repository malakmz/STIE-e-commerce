import { mysqlTable, varchar, text, json, index, uniqueIndex } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { categories } from "./categories";
import { reviews } from "./reviews";
import { orderRequests } from "./orderRequests";

export const products = mysqlTable(
  "products",
  {
    productId: varchar("product_id", { length: 36 }).primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    image: json("image").$type<string[]>().default([]),

    // FK to Category
    categoryId: varchar("category_id", { length: 36 }).notNull(),
    productRef: varchar("product_ref", { length: 16 }).notNull(),
  },
  (t) => ({
    categoryIdx: index("idx_products_category").on(t.categoryId),
    productRefUx: uniqueIndex("ux_products_product_ref").on(t.productRef),
  })
);

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.categoryId],
  }),
  reviews: many(reviews),
  orderRequests: many(orderRequests),
}));
