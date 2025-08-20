"use server";

import { getDb } from "@/db"; // your Drizzle client (MySQL)
import { products } from "@/db/schema/products";
import { eq } from "drizzle-orm";

export type ProductCardData = {
  id: string;
  name: string;
  description: string | null;
  image: string[]; // we'll use the first image in the json[]
  categoryId: string;
};
/** Helper: normalize DB JSON to string[] */
function toStringArray(v: unknown): string[] {
  return Array.isArray(v)
    ? v.filter((x): x is string => typeof x === "string")
    : [];
}
export async function listProducts(): Promise<ProductCardData[]> {
  const db = await getDb();
  const rows = await db.select().from(products).orderBy(products.name);
  return rows.map((r) => ({
    id: r.productId,
    name: r.name,
    description: r.description ?? null,
    image: toStringArray(r.image),
    categoryId: r.categoryId,
  }));
}

export async function getProductById(
  id: string
): Promise<ProductCardData | null> {
  const db = await getDb();
  const [r] = await db
    .select()
    .from(products)
    .where(eq(products.productId, id))
    .limit(1);
  if (!r) return null;
  return {
    id: r.productId,
    name: r.name,
    description: r.description ?? null,
    image: toStringArray(r.image),
    categoryId: r.categoryId,
  };
}
export async function getProductsByCategory(
  categoryId: string
): Promise<ProductCardData[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.categoryId, categoryId))
    .orderBy(products.name);
  return rows.map((r) => ({
    id: r.productId,
    name: r.name,
    description: r.description ?? null,
    image: toStringArray(r.image),
    categoryId: r.categoryId,
  }));
}
