import {
  mysqlTable,
  varchar,
  index,
  foreignKey,
  text,
  mysqlEnum,
  timestamp,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { orderRequests } from "./orderRequests";
import { type Attachment } from "@/lib/types";

const CONTACT_TYPE = ["existing-order", "general-contact"] as const;

export const followUpRequests = mysqlTable(
  "follow_up_requests",
  {
    followUpRequestId: varchar("follow_up_request_id", {
      length: 36,
    }).primaryKey(),

    clientName: varchar("client_name", { length: 255 }).notNull(),
    clientPhone: varchar("client_phone", { length: 64 }).notNull(),
    clientEmail: varchar("client_email", { length: 255 }).notNull(),

    message: text("message").notNull(),
    contactType: mysqlEnum("contact_type", CONTACT_TYPE)
      .notNull()
      .default("general-contact"),

    // 🔁 devient optionnelle
    orderRequestId: varchar("order_request_id", { length: 36 }).$type<
      string | null
    >(),

    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orderIdx: index("idx_followups_order").on(t.orderRequestId),
    createdIdx: index("idx_followups_created").on(t.createdAt),

    // FK facultative : SET NULL si la commande est supprimée
    orderFk: foreignKey({
      columns: [t.orderRequestId],
      foreignColumns: [orderRequests.orderRequestId],
      name: "fk_followup_order",
    })
      .onDelete("set null")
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
