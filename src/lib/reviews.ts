"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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
import { reviews as r, products as p } from "@/db/schema";

/* ────────────────────────────────────────────────────────────────────────────
   Types & helpers
──────────────────────────────────────────────────────────────────────────── */

export type Review = {
  reviewId: string;
  nbStars: number;
  comment: string | null;
  image: string[] | null; // normalized to string[] | null on read
  productId: string;
  productName?: string | null;
};

const reviewSchema = z.object({
  nbStars: z
    .number()
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z.string().nullable(),
  image: z.array(z.string().url("Invalid URL")).nullable(),
  productId: z.string().min(1, "Product is required"),
});

// Normalize any DB JSON-ish value to string[]
function toStringArray(v: unknown): string[] {
  if (Array.isArray(v))
    return v.filter((x): x is string => typeof x === "string");

  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed))
        return parsed.filter((x): x is string => typeof x === "string");
      if (typeof parsed === "string") return [parsed];
      return [];
    } catch {
      return v.trim() ? [v] : [];
    }
  }

  if (v instanceof Buffer) {
    try {
      const parsed = JSON.parse(v.toString("utf8"));
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  }

  if (v && typeof v === "object") {
    try {
      const str = JSON.stringify(v);
      const parsed = JSON.parse(str);
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  }

  return [];
}

function buildWhere({
  search,
  productId,
  stars,
}: {
  search?: string;
  productId?: string;
  stars?: number;
}): SQL | undefined {
  const conds: SQL[] = [];

  if (search) {
    const q = `%${search}%`;
    const s = or(like(r.comment, q), like(p.name, q));
    if (s) conds.push(s);
  }

  if (productId) conds.push(eq(r.productId, productId));
  if (typeof stars === "number" && !Number.isNaN(stars))
    conds.push(eq(r.nbStars, stars));

  if (conds.length === 0) return undefined;
  if (conds.length === 1) return conds[0];
  return and(...conds);
}

const SORT_MAP = {
  nbStars: r.nbStars,
  productName: p.name,
  reviewId: r.reviewId,
} as const;

/* ────────────────────────────────────────────────────────────────────────────
   List with pagination / filters / sorting
──────────────────────────────────────────────────────────────────────────── */

export async function getReviews(
  page = 1,
  limit = 10,
  search = "",
  sort:
    | keyof typeof SORT_MAP
    | "nb_stars"
    | "product_name"
    | "review_id" = "nbStars",
  order: "asc" | "desc" = "desc",
  productId = "",
  stars = ""
) {
  const db = await getDb();

  // accept legacy snake-case sort keys for convenience
  const normalizedSort =
    sort === "nb_stars"
      ? "nbStars"
      : sort === "product_name"
      ? "productName"
      : sort === "review_id"
      ? "reviewId"
      : sort;

  const whereClause = buildWhere({
    search: search || undefined,
    productId: productId || undefined,
    stars: stars ? Number(stars) : undefined,
  });

  // COUNT
  const countBase = db
    .select({ total: sql<number>`count(*)` })
    .from(r)
    .leftJoin(p, eq(r.productId, p.productId));

  const [{ total }] = whereClause
    ? await countBase.where(whereClause)
    : await countBase;

  // ORDER BY
  const sortCol =
    SORT_MAP[normalizedSort as keyof typeof SORT_MAP] ?? r.reviewId;
  const orderBy = order === "asc" ? asc(sortCol) : desc(sortCol);

  // DATA
  const base = db
    .select({
      reviewId: r.reviewId,
      nbStars: r.nbStars,
      comment: r.comment,
      image: r.image,
      productId: r.productId,
      productName: p.name,
    })
    .from(r)
    .leftJoin(p, eq(r.productId, p.productId))
    .orderBy(orderBy)
    .limit(limit)
    .offset((page - 1) * limit);

  const rows = whereClause ? await base.where(whereClause) : await base;

  return {
    reviews: rows.map<Review>((row) => ({
      reviewId: row.reviewId,
      nbStars: row.nbStars,
      comment: row.comment ?? null,
      image: ((): string[] | null => {
        const arr = toStringArray(row.image as unknown);
        return arr.length ? arr : null;
      })(),
      productId: row.productId,
      productName: row.productName ?? null,
    })),
    total,
    pages: Math.ceil(total / limit),
  };
}

/* ────────────────────────────────────────────────────────────────────────────
   Single fetch
──────────────────────────────────────────────────────────────────────────── */

export async function getReview(id: string): Promise<Review | null> {
  const db = await getDb();

  const rows = await db
    .select({
      reviewId: r.reviewId,
      nbStars: r.nbStars,
      comment: r.comment,
      image: r.image,
      productId: r.productId,
      productName: p.name,
    })
    .from(r)
    .leftJoin(p, eq(r.productId, p.productId))
    .where(eq(r.reviewId, id))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  return {
    reviewId: row.reviewId,
    nbStars: row.nbStars,
    comment: row.comment ?? null,
    image: ((): string[] | null => {
      const arr = toStringArray(row.image as unknown);
      return arr.length ? arr : null;
    })(),
    productId: row.productId,
    productName: row.productName ?? null,
  };
}

/* ────────────────────────────────────────────────────────────────────────────
   Create / Update / Delete
──────────────────────────────────────────────────────────────────────────── */

export async function createReview(formData: FormData) {
  const db = await getDb();

  // support both camelCase & snake_case form keys
  const nbStarsRaw = (formData.get("nbStars") ?? formData.get("nb_stars")) as
    | string
    | number
    | null;
  const productIdRaw = (formData.get("productId") ??
    formData.get("product_id")) as string | null;
  const commentRaw = (formData.get("comment") as string) ?? null;
  const imageRaw = (formData.get("image") as string) ?? null;

  const data = {
    nbStars: Number(nbStarsRaw),
    comment: commentRaw || null,
    image: imageRaw ? (JSON.parse(imageRaw) as string[]) : null,
    productId: productIdRaw as string,
  };

  const validated = reviewSchema.parse(data);

  await db.insert(r).values({
    reviewId: crypto.randomUUID(),
    nbStars: validated.nbStars,
    comment: validated.comment,
    image: validated.image as unknown as any, // if column is JSON, Drizzle will handle; if TEXT, you can stringify instead
    productId: validated.productId,
  });

  revalidatePath("/admin/reviews");
  redirect("/admin/reviews");
}

export async function updateReview(id: string, formData: FormData) {
  const db = await getDb();

  const nbStarsRaw = (formData.get("nbStars") ?? formData.get("nb_stars")) as
    | string
    | number
    | null;
  const productIdRaw = (formData.get("productId") ??
    formData.get("product_id")) as string | null;
  const commentRaw = (formData.get("comment") as string) ?? null;
  const imageRaw = (formData.get("image") as string) ?? null;

  const data = {
    nbStars: Number(nbStarsRaw),
    comment: commentRaw || null,
    image: imageRaw ? (JSON.parse(imageRaw) as string[]) : null,
    productId: productIdRaw as string,
  };

  const validated = reviewSchema.parse(data);

  await db
    .update(r)
    .set({
      nbStars: validated.nbStars,
      comment: validated.comment,
      image: validated.image as unknown as any,
      productId: validated.productId,
    })
    .where(eq(r.reviewId, id));

  revalidatePath("/admin/reviews");
  redirect("/admin/reviews");
}

export async function deleteReview(id: string) {
  const db = await getDb();
  await db.delete(r).where(eq(r.reviewId, id));
  revalidatePath("/admin/reviews");
}

export async function deleteReviews(ids: string[]) {
  if (!ids.length) return;
  const db = await getDb();
  await db.delete(r).where(inArray(r.reviewId, ids));
  revalidatePath("/admin/reviews");
}
