"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { asc, desc, eq, inArray, like, sql } from "drizzle-orm";
import { saveImagesFromFormData } from "./ImageUploads";

export async function getCategories() {
  const db = await getDb();
  return db
    .select()
    .from(schema.categories)
    .orderBy(schema.categories.categoryName);
}
export async function getCategoriesAdmin(
  page = 1,
  limit = 10,
  search = "",
  sort: "category_name" | "category_id" = "category_name",
  order: "asc" | "desc" = "asc"
) {
  const db = await getDb();
  const c = schema.categories;
  const offset = (page - 1) * limit;

  const conditions = search ? like(c.categoryName, `%${search}%`) : undefined;

  // COUNT
  const countQuery = db.select({ total: sql<number>`count(*)` }).from(c);
  const [{ total }] = conditions
    ? await countQuery.where(conditions)
    : await countQuery;

  // SORT
  const sortCol = sort === "category_id" ? c.categoryId : c.categoryName;
  const orderBy = order === "asc" ? asc(sortCol) : desc(sortCol);

  // DATA
  const dataQuery = db
    .select({
      categoryId: c.categoryId,
      categoryName: c.categoryName,
      categoryImage: c.categoryImage,
    })
    .from(c)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const rows = conditions ? await dataQuery.where(conditions) : await dataQuery;

  return {
    categories: rows,
    total,
    pages: Math.ceil(total / limit),
  };
}

// 1) Schema for validation
const categorySchema = z.object({
  category_name: z
    .string()
    .min(1, "Category name is required")
    .max(255, "Name too long"),
  // longtext JSON: array of URL strings or null
});

// Type from Drizzle (adjust if your table name differs)
export type Category = {
  categoryId: string;
  categoryName: string;
  categoryImage: string[] | null;
};

// 2) Small helpers
function parseJsonArray(value: unknown): string[] | null {
  if (!value) return null;
  try {
    const arr = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(arr) ? arr.map(String) : null;
  } catch {
    return null;
  }
}
function orderExpr(
  sort: "category_name" | "category_id",
  order: "asc" | "desc"
) {
  const col =
    sort === "category_name"
      ? schema.categories.categoryName
      : schema.categories.categoryId;
  return order === "desc" ? desc(col) : asc(col);
}

// 3) Queries

export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  const rows = await db
    .select({
      categoryId: schema.categories.categoryId,
      categoryName: schema.categories.categoryName,
      categoryImage: schema.categories.categoryImage,
    })
    .from(schema.categories)
    .orderBy(asc(schema.categories.categoryName));

  return rows.map((r) => ({
    categoryId: r.categoryId,
    categoryName: r.categoryName,
    categoryImage: parseJsonArray(r.categoryImage),
  }));
}

export async function getCategory(id: string): Promise<Category | null> {
  const db = await getDb();
  const rows = await db
    .select({
      category_id: schema.categories.categoryId,
      category_name: schema.categories.categoryName,
      category_image: schema.categories.categoryImage,
    })
    .from(schema.categories)
    .where(eq(schema.categories.categoryId, id))
    .limit(1);

  const r = rows[0];
  return r
    ? {
        categoryId: r.category_id,
        categoryName: r.category_name,
        categoryImage: parseJsonArray(r.category_image),
      }
    : null;
}

export async function createCategory(formData: FormData) {
  const db = await getDb();

  const category_name = String(formData.get("category_name") ?? "");
  const { category_name: vName } = categorySchema.parse({ category_name });

  // files -> URLs (uploads/categories)
  const imageUrls = await saveImagesFromFormData(formData, "categories");

  await db.insert(schema.categories).values({
    categoryId: crypto.randomUUID(),
    categoryName: vName,
    categoryImage: imageUrls, // JSON string[]
  });

  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}


export async function updateCategory(id: string, formData: FormData) {
  const db = await getDb();

  const category_name = String(formData.get("category_name") ?? "");
  const { category_name: vName } = categorySchema.parse({ category_name });

  const newUrls = await saveImagesFromFormData(formData, "categories");

  // REPLACE: keep existing if none uploaded
  let imageToPersist: string[] = newUrls;
  if (newUrls.length === 0) {
    const current = await db
      .select({ image: schema.categories.categoryImage })
      .from(schema.categories)
      .where(eq(schema.categories.categoryId, id))
      .limit(1);
    const existing = current?.[0]?.image ?? [];
    imageToPersist = Array.isArray(existing) ? existing.map(String) : [];
  }

  await db
    .update(schema.categories)
    .set({
      categoryName: vName,
      categoryImage: imageToPersist,
    })
    .where(eq(schema.categories.categoryId, id));

  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}


export async function deleteCategory(id: string) {
  const db = await getDb();

  // guard: do not delete if products exist
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.products)
    .where(eq(schema.products.categoryId, id));

  if (count > 0)
    throw new Error("Cannot delete category with existing products");

  await db
    .delete(schema.categories)
    .where(eq(schema.categories.categoryId, id));
  revalidatePath("/admin/categories");
}

export async function deleteCategories(ids: string[]) {
  if (!ids.length) return;
  const db = await getDb();

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.products)
    .where(inArray(schema.products.categoryId, ids));

  if (count > 0)
    throw new Error("Cannot delete categories with existing products");

  await db
    .delete(schema.categories)
    .where(inArray(schema.categories.categoryId, ids));
  revalidatePath("/admin/categories");
}
// --- Storefront-only shape (non-breaking) ---
export type StorefrontCategory = {
  id: string;
  name: string;
  image: string[]; // always an array, never null
};

// Normalize to array (reuses your parseJsonArray, but never returns null)
function toArray(v: unknown): string[] {
  const arr = parseJsonArray(v);
  return Array.isArray(arr) ? arr : [];
}
// Single category for the public page /products/[categoryId]
export async function getStorefrontCategoryById(
  id: string
): Promise<StorefrontCategory | null> {
  const db = await getDb();
  const c = schema.categories;

  const rows = await db
    .select({
      id: c.categoryId,
      name: c.categoryName,
      image: c.categoryImage,
    })
    .from(c)
    .where(eq(c.categoryId, id))
    .limit(1);

  const r = rows[0];
  if (!r) return null;

  return {
    id: r.id,
    name: r.name,
    image: toArray(r.image),
  };
}

// (Optional) list for storefront menus, if you ever need it
export async function listStorefrontCategories(): Promise<
  StorefrontCategory[]
> {
  const db = await getDb();
  const c = schema.categories;

  const rows = await db
    .select({
      id: c.categoryId,
      name: c.categoryName,
      image: c.categoryImage,
    })
    .from(c)
    .orderBy(asc(c.categoryName));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    image: toArray(r.image),
  }));
}
