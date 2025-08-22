import { mysqlTable, varchar, index, foreignKey, json } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { orderRequests } from "./orderRequests";
import { type Attachment } from "@/lib/types";

export const followUpRequests = mysqlTable(
  "follow_up_requests",
  {
    followUpRequestId: varchar("follow_up_request_id", {
      length: 36,
    }).primaryKey(),
    clientName: varchar("client_name", { length: 255 }).notNull(),
    clientPhone: varchar("client_phone", { length: 64 }),
    clientEmail: varchar("client_email", { length: 255 }),

    // FK: each follow-up belongs to exactly one order (NOT NULL)
    orderRequestId: varchar("order_request_id", { length: 36 }).notNull(),
    
  },
  (t) => ({
    // plain index (NOT UNIQUE) — allows many follow-ups per order
    orderIdx: index("idx_followups_order").on(t.orderRequestId),
    orderFk: foreignKey({
      columns: [t.orderRequestId],
      foreignColumns: [orderRequests.orderRequestId],
      name: "fk_followup_order",
    })
      .onDelete("cascade")
      .onUpdate("no action"),
  })
);

export const followUpRequestsRelations = relations(
  followUpRequests,
  ({ one }) => ({
    orderRequest: one(orderRequests, {
      fields: [followUpRequests.orderRequestId],
      references: [orderRequests.orderRequestId],
    }),
  })
);
