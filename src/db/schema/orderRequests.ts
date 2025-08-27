import {
  mysqlTable,
  varchar,
  text,
  date,
  mysqlEnum,
  index,
  json,
  uniqueIndex
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { products } from "./products";
import { followUpRequests } from "./followUpRequests";
import { type Attachment } from "@/lib/types";

// Reusable values (not a builder)
const ORDER_STATUS = [
  "pending",
  "approved",
  "rejected",
  "fulfilled",
  "cancelled",
] as const;

export const orderRequests = mysqlTable(
  "order_requests",
  {
    orderRequestId: varchar("order_request_id", { length: 36 }).primaryKey(),
    clientName: varchar("client_name", { length: 255 }).notNull(),
    clientEmail: varchar("client_email", { length: 255 }).notNull(),
    clientPhone: varchar("client_phone", { length: 64 }).notNull(),
    message: text("message"),

    // ✅ Define the enum inline on the column
    status: mysqlEnum("status", ORDER_STATUS).default("pending").notNull(),

    // Use `date` if you only need YYYY-MM-DD; use `timestamp` if time is needed
    orderDate: date("order_date").notNull(),

    productId: varchar("product_id", { length: 36 }),
    attachments: json("attachments").$type<Attachment[]>().default([]),
    orderRef: varchar("order_ref", { length: 16 }).notNull(),
  },
  (t) => ({
    productIdx: index("idx_order_requests_product").on(t.productId),
    orderRefUx: uniqueIndex("ux_order_requests_order_ref").on(t.orderRef),
  })
);

export const orderRequestsRelations = relations(
  orderRequests,
  ({ one, many }) => ({
    product: one(products, {
      fields: [orderRequests.productId],
      references: [products.productId],
    }),
    followUps: many(followUpRequests), // ne remonte que ceux dont order_request_id = orderRequestId
  })
);
