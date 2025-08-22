"use server";

import { getDb } from "@/db";
import { and, or, like, eq, sql, asc, desc, type SQL } from "drizzle-orm";
import { followUpRequests as f, orderRequests as o } from "@/db/schema";

export type FollowUpRequest = {
  followUpRequestId: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  orderRequestId: string | null;
  message: string;
  contactType: "existing-order" | "general-contact";
  createdAt: string; // If your schema returns Date, change to Date
  order_request_client: string | null; // LEFT JOIN => can be null
};

const SORT_MAP = {
  clientName: f.clientName,
  contactType: f.contactType,
  createdAt: f.createdAt,
} as const;

export async function getFollowUpRequests(
  page = 1,
  limit = 10,
  search = "",
  sort = "createdAt",
  order: "asc" | "desc" = "desc",
  contactType = ""
) {
  const db = await getDb();
  const offset = (page - 1) * limit;
  const q = `%${search}%`;

  // Build conditions safely (avoid pushing undefined)
  const conditions: SQL[] = [];

  if (search) {
    const searchCond = or(
      like(f.clientName, q),
      like(f.clientEmail, q),
      like(f.message, q)
    ) as SQL;
    conditions.push(searchCond);
  }

  if (contactType) {
    const contactCond = eq(f.contactType, contactType as any);
    conditions.push(contactCond);
  }

  const whereClause: SQL | undefined =
    conditions.length === 0
      ? undefined
      : conditions.length === 1
      ? conditions[0]
      : and(...conditions);

  // COUNT (branch, don't reassign)
  const countBase = db.select({ total: sql<number>`count(*)` }).from(f);
  const [{ total }] = whereClause
    ? await countBase.where(whereClause)
    : await countBase;

  // ORDER BY (whitelist)
  const sortCol = SORT_MAP[sort as keyof typeof SORT_MAP] ?? f.createdAt;
  const orderBy = order === "asc" ? asc(sortCol) : desc(sortCol);

  // DATA (branch, don't reassign)
  const dataBase = db
    .select({
      followUpRequestId: f.followUpRequestId,
      clientName: f.clientName,
      clientPhone: f.clientPhone,
      clientEmail: f.clientEmail,
      orderRequestId: f.orderRequestId,
      message: f.message,
      contactType: f.contactType,
      createdAt: f.createdAt,
      order_request_client: o.clientName, // string | null
    })
    .from(f)
    .leftJoin(o, eq(f.orderRequestId, o.orderRequestId))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const rows = whereClause ? await dataBase.where(whereClause) : await dataBase;

  // If createdAt is Date in schema, convert here. If it's already string, this is a no-op.
  const followUpRequests: FollowUpRequest[] = rows.map((r) => ({
    ...r,
    createdAt:
      (r.createdAt as unknown as Date)?.toISOString?.() ?? (r.createdAt as any),
    // order_request_client is already string | null as required
  }));

  return {
    followUpRequests,
    total,
    pages: Math.ceil(total / limit),
  };
}

export async function getFollowUpRequest(
  id: string
): Promise<FollowUpRequest | null> {
  const db = await getDb();

  const base = db
    .select({
      followUpRequestId: f.followUpRequestId,
      clientName: f.clientName,
      clientPhone: f.clientPhone,
      clientEmail: f.clientEmail,
      orderRequestId: f.orderRequestId,
      message: f.message,
      contactType: f.contactType,
      createdAt: f.createdAt,
      order_request_client: o.clientName, // string | null
    })
    .from(f)
    .leftJoin(o, eq(f.orderRequestId, o.orderRequestId))
    .where(eq(f.followUpRequestId, id))
    .limit(1);

  const rows = await base;
  if (!rows.length) return null;

  const r = rows[0];
  return {
    ...r,
    createdAt:
      (r.createdAt as unknown as Date)?.toISOString?.() ?? (r.createdAt as any),
  };
}
