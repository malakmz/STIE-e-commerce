"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db"; // Drizzle client (mysql2)
import { products, categories } from "@/db/schema"; // <-- adjust if categories is elsewhere
import { and, asc, desc, eq, like, or, sql, type SQL } from "drizzle-orm";
import * as schema from "@/db/schema";
import { saveImagesFromFormData } from "./ImageUploads";
import { makeRef } from "./ref";
/* ===========================
   Shared helpers & types
=========================== */

export async function getProducts(){
  const pdts = await getDb()
  return pdts.select().from(schema.products).orderBy(schema.products.name)
}

export type ProductCardData = {
  id: string;
  name: string;
  description: string | null;
  image: string[]; // storefront uses an array
  categoryId: string;
};

export type Product = {
  product_id: string;
  name: string;
  description: string | null;
  image: string[] | null; // admin API keeps nullable array
  category_id: string;
  category_name?: string | null;
};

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

  // Some drivers may return an object if column is JSON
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

// Build an optional WHERE clause (used by admin pagination)
function buildProductWhere({
  search,
  categoryId,
}: {
  search?: string;
  categoryId?: string;
}): SQL | undefined {
  const conds: SQL[] = [];
  if (search) {
    const q = `%${search}%`;
    const searchCond = or(like(products.name, q), like(products.productId, q));
    if (searchCond) conds.push(searchCond);
  }
  if (categoryId) {
    conds.push(eq(products.categoryId, categoryId));
  }
  if (conds.length === 0) return undefined;
  if (conds.length === 1) return conds[0];
  return and(...conds);
}

/* ===========================
   Storefront-facing API (camelCase)
=========================== */

export async function listProducts(): Promise<ProductCardData[]> {
  const db = await getDb();
  const rows = await db.select().from(products).orderBy(products.name);

  return rows.map((r) => ({
    id: r.productId,
    name: r.name,
    description: (r as any).description ?? null,
    image: toStringArray((r as any).image),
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
    description: (r as any).description ?? null,
    image: toStringArray((r as any).image),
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
    description: (r as any).description ?? null,
    image: toStringArray((r as any).image),
    categoryId: r.categoryId,
  }));
}

/* ===========================
   Admin-facing API (snake_case + pagination & CRUD)
=========================== */

const productSchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name too long"),
  description: z.string().nullable(),
  category_id: z.string().min(1, "Category is required"),
});

export async function getProductsAdmin(
  page = 1,
  limit = 10,
  search = "",
  sort: "name" | "product_id" = "name",
  order: "asc" | "desc" = "asc",
  categoryId = ""
) {
  const db = await getDb();

  // WHERE
  const whereClause = buildProductWhere({
    search,
    categoryId: categoryId || undefined,
  });

  // COUNT
  const countBase = db.select({ total: sql<number>`count(*)` }).from(products);
  const [{ total }] = whereClause
    ? await countBase.where(whereClause)
    : await countBase;

  // ORDER BY (whitelist)
  const sortCol = sort === "name" ? products.name : products.productId;

  const orderBy = order === "asc" ? asc(sortCol) : desc(sortCol);

  // DATA
  const base = db
    .select({
      product_id: products.productId,
      name: products.name,
      description: products.description,
      image: products.image,
      category_id: products.categoryId,
      category_name: categories.categoryName,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.categoryId))
    .orderBy(orderBy)
    .limit(limit)
    .offset((page - 1) * limit);

  const rows = whereClause ? await base.where(whereClause) : await base;

  return {
    products: rows.map<Product>((r) => ({
      product_id: r.product_id,
      name: r.name,
      description: r.description ?? null,
      image: ((): string[] | null => {
        const arr = toStringArray(r.image as unknown);
        return arr.length ? arr : null;
      })(),
      category_id: r.category_id,
      category_name: r.category_name ?? null,
    })),
    total,
    pages: Math.ceil(total / limit),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  const rows = await db
    .select({
      product_id: products.productId,
      name: products.name,
      description: products.description,
      image: products.image,
      category_id: products.categoryId,
      category_name: categories.categoryName,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.categoryId))
    .orderBy(asc(products.name));

  return rows.map<Product>((r) => ({
    product_id: r.product_id,
    name: r.name,
    description: r.description ?? null,
    image: ((): string[] | null => {
      const arr = toStringArray(r.image as unknown);
      return arr.length ? arr : null;
    })(),
    category_id: r.category_id,
    category_name: r.category_name ?? null,
  }));
}

export async function getProduct(id: string): Promise<Product | null> {
  const db = await getDb();
  const rows = await db
    .select({
      product_id: products.productId,
      name: products.name,
      description: products.description,
      image: products.image,
      category_id: products.categoryId,
      category_name: categories.categoryName,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.categoryId))
    .where(eq(products.productId, id))
    .limit(1);

  const r = rows[0];
  if (!r) return null;

  return {
    product_id: r.product_id,
    name: r.name,
    description: r.description ?? null,
    image: ((): string[] | null => {
      const arr = toStringArray(r.image as unknown);
      return arr.length ? arr : null;
    })(),
    category_id: r.category_id,
    category_name: r.category_name ?? null,
  };
}

export async function createProduct(formData: FormData) {
  const db = await getDb();

  const name = String(formData.get("name") ?? "");
  const description = (formData.get("description") as string) || null;
  const category_id = String(formData.get("category_id") ?? "");

  // Sauvegarder les images -> URLs publiques
  const imageUrls = await saveImagesFromFormData(formData, "products");
  const { name: vName, description: vDesc, category_id: vCategoryId } =
    productSchema.parse({ name, description, category_id });

  const productRef = makeRef("PRD",8); // Génère un productRef unique de 8 caractères

  await db.insert(products).values({
    productId: crypto.randomUUID(),
    name: vName,
    description: vDesc,
    image: imageUrls,            // <- array<string>
    categoryId: vCategoryId,
    productRef: productRef,
  });

  revalidatePath("/admin/products");
  redirect("/admin/products");
}


export async function updateProduct(id: string, formData: FormData) {
  const db = await getDb();

  const name = String(formData.get("name") ?? "");
  const description = (formData.get("description") as string) || null;
  const category_id = String(formData.get("category_id") ?? "");

  const newUrls = await saveImagesFromFormData(formData, "products");
  const { name: vName, description: vDesc, category_id: vCategoryId } =
    productSchema.parse({ name, description, category_id });

  const current = await db
    .select({ image: products.image })
    .from(products)
    .where(eq(products.productId, id))
    .limit(1);

  const existing = (current?.[0]?.image ?? []) as string[];
  const imageToPersist = [...existing, ...newUrls];


  await db
    .update(products)
    .set({
      name: vName,
      description: vDesc,
      image: imageToPersist,
      categoryId: vCategoryId,
    })
    .where(eq(products.productId, id));

  revalidatePath("/admin/products");
  redirect("/admin/products");
}


export async function deleteProduct(id: string) {
  const db = await getDb();
  await db.delete(products).where(eq(products.productId, id));
  revalidatePath("/admin/products");
}

export async function deleteProducts(ids: string[]) {
  const db = await getDb();
  if (ids.length === 0) return;
  // mysql IN with Drizzle: eq + sql.in isn’t needed; use sql`...` for a compact IN
  await db.execute(
    sql`delete from ${products} where ${products.productId} in (${sql.join(
      ids.map((x) => sql.placeholder(x as any)),
      sql`,`
    )})`
  );
  revalidatePath("/admin/products");
}
