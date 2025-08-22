"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import {
  and,
  or,
  like,
  eq,
  inArray,
  sql,
  asc,
  desc,
  type SQL,
} from "drizzle-orm";
import { orderRequests as o, products as p } from "@/db/schema";

/* ──────────────────────────────────────────────────────────────
   Types & validation
─────────────────────────────────────────────────────────────── */
type OrderStatus = (typeof o.status.enumValues)[number];
const statusUpdateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "fulfilled"]),
});

export type OrderRequest = {
  orderRequestId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  message: string | null;
  status: OrderStatus;
  orderDate: string; // always normalize to string
  productId: string;
  productName: string | null; // ✅ null not undefined
};

/* ──────────────────────────────────────────────────────────────
   Helpers
─────────────────────────────────────────────────────────────── */

function buildWhere({
  search,
  status,
  productId,
}: {
  search?: string;
  status?: string;
  productId?: string;
}): SQL | undefined {
  const conds: SQL[] = [];
  if (search) {
    const q = `%${search}%`;
    const s = or(
      like(o.clientName, q),
      like(o.clientEmail, q),
      like(p.name, q)
    );
    if (s) conds.push(s);
  }
  if (status) conds.push(eq(o.status, status as any));
  if (productId) conds.push(eq(o.productId, productId));

  if (conds.length === 0) return undefined;
  if (conds.length === 1) return conds[0];
  return and(...conds);
}

// allow both your current snake_case sort keys and camelCase
const SORT_MAP = {
  client_name: o.clientName,
  clientName: o.clientName,
  status: o.status,
  product_name: p.name,
  productName: p.name,
  order_date: o.orderDate,
  orderDate: o.orderDate,
} as const;

/* ──────────────────────────────────────────────────────────────
   List with pagination / filters / sorting
─────────────────────────────────────────────────────────────── */

export async function getOrderRequests(
  page = 1,
  limit = 10,
  search = "",
  sort: keyof typeof SORT_MAP | string = "order_date",
  order: "asc" | "desc" = "desc",
  status = "",
  productId = ""
) {
  const db = await getDb();
  const whereClause = buildWhere({
    search: search || undefined,
    status: status || undefined,
    productId: productId || undefined,
  });

  // COUNT
  const countBase = db
    .select({ total: sql<number>`count(*)` })
    .from(o)
    .leftJoin(p, eq(o.productId, p.productId));
  const [{ total }] = whereClause
    ? await countBase.where(whereClause)
    : await countBase;

  // ORDER BY (whitelist)
  const sortCol = SORT_MAP[sort as keyof typeof SORT_MAP] ?? o.orderDate;
  const orderBy = order === "asc" ? asc(sortCol) : desc(sortCol);

  // DATA
  const base = db
    .select({
      orderRequestId: o.orderRequestId,
      clientName: o.clientName,
      clientEmail: o.clientEmail,
      clientPhone: o.clientPhone,
      message: o.message,
      status: o.status,
      orderDate: o.orderDate,
      productId: o.productId,
      productName: p.name,
    })
    .from(o)
    .leftJoin(p, eq(o.productId, p.productId))
    .orderBy(orderBy)
    .limit(limit)
    .offset((page - 1) * limit);

  // If orderDate is a Date in your schema, convert to ISO string for consistency
  const rows = whereClause ? await base.where(whereClause) : await base;

  const orderRequests: OrderRequest[] = rows.map(
    (r): OrderRequest => ({
      orderRequestId: r.orderRequestId,
      clientName: r.clientName,
      clientEmail: r.clientEmail,
      clientPhone: r.clientPhone,
      message: r.message,
      status: r.status,
      orderDate:
        (r.orderDate as unknown as Date)?.toISOString?.() ??
        String(r.orderDate),
      productId: r.productId,
      productName: r.productName ?? null,
    })
  );

  return {
    orderRequests,
    total,
    pages: Math.ceil(total / limit),
  };
}

/* ──────────────────────────────────────────────────────────────
   Single fetch
─────────────────────────────────────────────────────────────── */

export async function getOrderRequest(
  id: string
): Promise<OrderRequest | null> {
  const db = await getDb();

  const rows = await db
    .select({
      orderRequestId: o.orderRequestId,
      clientName: o.clientName,
      clientEmail: o.clientEmail,
      clientPhone: o.clientPhone,
      message: o.message,
      status: o.status,
      orderDate: o.orderDate,
      productId: o.productId,
      productName: p.name,
    })
    .from(o)
    .leftJoin(p, eq(o.productId, p.productId))
    .where(eq(o.orderRequestId, id))
    .limit(1);

  const r = rows[0];
  if (!r) return null;

  return {
    orderRequestId: r.orderRequestId,
    clientName: r.clientName,
    clientEmail: r.clientEmail,
    clientPhone: r.clientPhone,
    message: r.message,
    status: r.status,
    orderDate:
      (r.orderDate as unknown as Date)?.toISOString?.() ?? String(r.orderDate),
    productId: r.productId,
    productName: r.productName ?? null,
  };
}

/* ──────────────────────────────────────────────────────────────
   Update status
─────────────────────────────────────────────────────────────── */

export async function updateOrderRequestStatus(id: string, formData: FormData) {
  const db = await getDb();

  // accept both "status" and legacy cases
  const statusRaw = (formData.get("status") ?? formData.get("Status")) as
    | string
    | null;
  const validated = statusUpdateSchema.parse({ status: statusRaw });

  await db
    .update(o)
    .set({ status: validated.status })
    .where(eq(o.orderRequestId, id));

  revalidatePath("/admin/order-requests");
}

/* ──────────────────────────────────────────────────────────────
   Stats (group by status)
─────────────────────────────────────────────────────────────── */

export async function getOrderRequestStats() {
  const db = await getDb();

  const rows = await db
    .select({
      status: o.status,
      count: sql<number>`count(*)`,
    })
    .from(o)
    .groupBy(o.status);

  const result = {
    pending: 0,
    approved: 0,
    rejected: 0,
    fulfilled: 0,
  } as Record<OrderRequest["status"], number>;

  for (const row of rows) {
    // row.status is typed to your enum in schema; cast is safe here
    result[row.status as OrderRequest["status"]] = Number(row.count ?? 0);
  }

  return result;
}
