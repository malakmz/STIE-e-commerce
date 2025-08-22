"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { asc, desc, eq, inArray, like, sql } from "drizzle-orm";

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
  category_image: z.array(z.string().url("Invalid URL")).nullable(),
});

// Type from Drizzle (adjust if your table name differs)
export type Category = {
  category_id: string;
  category_name: string;
  category_image: string[] | null;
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
    category_id: r.categoryId,
    category_name: r.categoryName,
    category_image: parseJsonArray(r.categoryImage),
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
        category_id: r.category_id,
        category_name: r.category_name,
        category_image: parseJsonArray(r.category_image),
      }
    : null;
}

export async function createCategory(formData: FormData) {
  const db = await getDb();

  const data = {
    category_name: String(formData.get("category_name") ?? ""),
    category_image: formData.get("category_image")
      ? parseJsonArray(formData.get("category_image") as string)
      : null,
  };
  const validated = categorySchema.parse(data);

  await db.insert(schema.categories).values({
    categoryId: crypto.randomUUID(), // Node 18+ built-in
    categoryName: validated.category_name,
    categoryImage: validated.category_image,
  });

  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function updateCategory(id: string, formData: FormData) {
  const db = await getDb();

  const data = {
    category_name: String(formData.get("category_name") ?? ""),
    category_image: formData.get("category_image")
      ? parseJsonArray(formData.get("category_image") as string)
      : null,
  };
  const validated = categorySchema.parse(data);

  await db
    .update(schema.categories)
    .set({
      categoryName: validated.category_name,
      categoryImage: validated.category_image,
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
