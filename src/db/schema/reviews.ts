import {
  mysqlTable,
  varchar,
  int,
  json,
  text,
  index,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { products } from "./products";

export const reviews = mysqlTable(
  "reviews",
  {
    reviewId: varchar("review_id", { length: 36 }).primaryKey(),
    nbStars: int("nb_stars").notNull(), // 1..5 (validate in app)
    comment: text("comment"),
    image: json("image").$type<string[]>().default([]),

    productId: varchar("product_id", { length: 36 }).notNull(),
  },
  (t) => ({
    productIdx: index("idx_reviews_product").on(t.productId),
  })
);

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.productId],
  }),
}));
