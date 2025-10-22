"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { asc, desc, eq, inArray, like, sql } from "drizzle-orm";
import {services} from "@/db/schema";
import { saveImagesFromFormData } from "./ImageUploads";


// Zod validation
const serviceSchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name too long"),
  description: z.string().nullable(),
});

export type Service = {
  service_id: string;
  name: string;
  description: string | null;
  image: string[] | null;
};

// Helpers
function parseJsonArray(value: unknown): string[] | null {
  if (!value) return null;
  try {
    const v = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(v) ? v.map(String) : null;
  } catch {
    return null;
  }
}

function orderExpr(sort: "name" | "service_id", order: "asc" | "desc") {
  // If your schema uses camelCase (serviceId), swap below accordingly
  const col =
    sort === "name"
      ? schema.services.name
      : (schema.services as any).serviceId ??
        (schema.services as any).service_id;

  return order === "desc" ? desc(col) : asc(col);
}

// List with paging/search/sort
export async function getServicesAdmin(
  page = 1,
  limit = 10,
  search = "",
  sort: "name" | "service_id" = "name",
  order: "asc" | "desc" = "asc"
) {
  const db = await getDb();
  const offset = (page - 1) * limit;
  const where = search ? like(schema.services.name, `%${search}%`) : undefined;

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)` })
    .from(schema.services)
    .where(where);

  const rows = await db
    .select({
      service_id:
        (schema.services as any).serviceId ??
        (schema.services as any).service_id,
      name: schema.services.name,
      description: schema.services.description,
      image: schema.services.image,
    })
    .from(schema.services)
    .where(where)
    .orderBy(orderExpr(sort, order))
    .limit(limit)
    .offset(offset);

  const services: Service[] = rows.map((r) => ({
    service_id: String(r.service_id),
    name: r.name,
    description: r.description ?? null,
    image: parseJsonArray(r.image),
  }));

  return {
    services,
    total,
    pages: Math.ceil(total / limit),
  };
}

// Read one
export async function getService(id: string): Promise<Service | null> {
  const db = await getDb();
  const idCol =
    (schema.services as any).serviceId ?? (schema.services as any).service_id;

  const rows = await db
    .select({
      service_id: idCol,
      name: schema.services.name,
      description: schema.services.description,
      image: schema.services.image,
    })
    .from(schema.services)
    .where(eq(idCol, id))
    .limit(1);

  const r = rows[0];
  return r
    ? {
        service_id: String(r.service_id),
        name: r.name,
        description: r.description ?? null,
        image: parseJsonArray(r.image),
      }
    : null;
}

// Create
export async function createService(formData: FormData) {
  const db = await getDb();

  const name = String(formData.get("name") ?? "");
  const description = (formData.get("description") as string) || null;

  // Sauvegarde des images (dossier uploads/services)
  const imageUrls = await saveImagesFromFormData(formData, "services");

  const { name: vName, description: vDescription } = serviceSchema.parse({
    name,
    description,
  });

  const idColKey =
    "serviceId" in schema.services ? "serviceId" : ("service_id" as const);

  await db.insert(schema.services).values({
    [idColKey]: crypto.randomUUID(),
    name: vName,
    description: vDescription,
    image: imageUrls, // array<string>
  } as any);

  revalidatePath("/admin/services");
  redirect("/admin/services");
}


// Update
export async function updateService(id: string, formData: FormData) {
  const db = await getDb();

  const name = String(formData.get("name") ?? "");
  const description = (formData.get("description") as string) || null;

  const newUrls = await saveImagesFromFormData(formData, "services");

  const { name: vName, description: vDescription } = serviceSchema.parse({
    name,
    description,
  });

  const idCol =
    (schema.services as any).serviceId ?? (schema.services as any).service_id;

  // REPLACE: si pas de nouveaux fichiers, garder l'existant
  let imageToPersist: string[] = newUrls;
  if (newUrls.length === 0) {
    const current = await db
      .select({ image: schema.services.image })
      .from(schema.services)
      .where(eq(idCol, id))
      .limit(1);
    const existing = current?.[0]?.image ?? [];
    imageToPersist = Array.isArray(existing) ? existing.map(String) : [];
  }

  await db
    .update(schema.services)
    .set({
      name: vName,
      description: vDescription,
      image: imageToPersist,
    })
    .where(eq(idCol, id));

  revalidatePath("/admin/services");
  redirect("/admin/services");
}


// Delete one
export async function deleteService(id: string) {
  const db = await getDb();
  const idCol =
    (schema.services as any).serviceId ?? (schema.services as any).service_id;

  await db.delete(schema.services).where(eq(idCol, id));
  revalidatePath("/admin/services");
}

// Delete many
export async function deleteServices(ids: string[]) {
  if (!ids.length) return;
  const db = await getDb();
  const idCol =
    (schema.services as any).serviceId ?? (schema.services as any).service_id;

  await db.delete(schema.services).where(inArray(idCol, ids));
  revalidatePath("/admin/services");
}

export async function getServices(){
    const db = await getDb()
    return db.select().from(services).orderBy(services.name)
}
