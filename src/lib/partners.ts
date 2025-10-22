// lib/partners.ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { partners } from "@/db/schema"; // if exported via index
import { asc, desc, eq, like, inArray, sql } from "drizzle-orm";
import { saveImagesFromFormData } from "./ImageUploads";

/* =============== Types & helpers =============== */

export type Partner = {
  partner_id: string;
  name: string;
  website: string | null;
  logo: string | null; // URL path stored in varchar
};

const partnerSchema = z.object({
  name: z.string().min(1, "Le nom est obligatoire").max(255, "Nom trop long"),
  website: z.string().url("URL invalide").nullable().or(z.literal("")).transform(v => v || null),
});

/* =============== Queries =============== */

// List (simple)
export async function getPartners(): Promise<Partner[]> {
  const db = await getDb();
  const rows = await db
    .select({
      partner_id: schema.partners.partnerId,
      name: schema.partners.name,
      website: schema.partners.website,
      logo: schema.partners.logo,
    })
    .from(schema.partners)
    .orderBy(asc(schema.partners.name));

  return rows.map(r => ({
    partner_id: r.partner_id,
    name: r.name,
    website: r.website ?? null,
    logo: r.logo ?? null,
  }));
}

// Admin table with paging/search/sort
export async function getPartnersAdmin(
  page = 1,
  limit = 10,
  search = "",
  sort: "name" | "partner_id" = "name",
  order: "asc" | "desc" = "asc"
) {
  const db = await getDb();
  const p = schema.partners;
  const where = search ? like(p.name, `%${search}%`) : undefined;

  // COUNT
  const countQ = db.select({ total: sql<number>`count(*)` }).from(p);
  const [{ total }] = where ? await countQ.where(where) : await countQ;

  // SORT
  const sortCol = sort === "partner_id" ? p.partnerId : p.name;
  const orderBy = order === "desc" ? desc(sortCol) : asc(sortCol);

  // DATA
  const rows = await db
    .select({
      partner_id: p.partnerId,
      name: p.name,
      website: p.website,
      logo: p.logo,
    })
    .from(p)
    .where(where)
    .orderBy(orderBy)
    .limit(limit)
    .offset((page - 1) * limit);

  return {
    partners: rows.map<Partner>(r => ({
      partner_id: r.partner_id,
      name: r.name,
      website: r.website ?? null,
      logo: r.logo ?? null,
    })),
    total,
    pages: Math.ceil(total / limit),
  };
}

// Read one
export async function getPartner(id: string): Promise<Partner | null> {
  const db = await getDb();
  const rows = await db
    .select({
      partner_id: schema.partners.partnerId,
      name: schema.partners.name,
      website: schema.partners.website,
      logo: schema.partners.logo,
    })
    .from(schema.partners)
    .where(eq(schema.partners.partnerId, id))
    .limit(1);

  const r = rows[0];
  return r
    ? {
        partner_id: r.partner_id,
        name: r.name,
        website: r.website ?? null,
        logo: r.logo ?? null,
      }
    : null;
}

// Create
export async function createPartner(formData: FormData) {
  const db = await getDb();

  const raw = {
    name: String(formData.get("name") ?? ""),
    website: (formData.get("website") as string) ?? "",
  };
  const { name, website } = partnerSchema.parse(raw);

  // upload single logo (optional)
  const logoUrls = await saveImagesFromFormData(formData, "partners", {
    fieldName: "logo",
    maxFiles: 1,
  });
  const logo = logoUrls[0] ?? null;

  await db.insert(schema.partners).values({
    partnerId: crypto.randomUUID(),
    name,
    website,
    logo,
  });

  revalidatePath("/admin/partners");
  redirect("/admin/partners");
}

// Update
export async function updatePartner(id: string, formData: FormData) {
  const db = await getDb();

  const raw = {
    name: String(formData.get("name") ?? ""),
    website: (formData.get("website") as string) ?? "",
  };
  const { name, website } = partnerSchema.parse(raw);

  // If a new logo file was uploaded, replace. If none, keep existing.
  const newLogoUrls = await saveImagesFromFormData(formData, "partners", {
    fieldName: "logo",
    maxFiles: 1,
  });

  let logoToPersist: string | null = null;
  if (newLogoUrls.length > 0) {
    logoToPersist = newLogoUrls[0];
  } else {
    const current = await db
      .select({ logo: schema.partners.logo })
      .from(schema.partners)
      .where(eq(schema.partners.partnerId, id))
      .limit(1);
    logoToPersist = current?.[0]?.logo ?? null;
  }

  await db
    .update(schema.partners)
    .set({
      name,
      website,
      logo: logoToPersist,
    })
    .where(eq(schema.partners.partnerId, id));

  revalidatePath("/admin/partners");
  redirect("/admin/partners");
}

// Delete one
export async function deletePartner(id: string) {
  const db = await getDb();
  await db.delete(schema.partners).where(eq(schema.partners.partnerId, id));
  revalidatePath("/admin/partners");
}

// Delete many
export async function deletePartners(ids: string[]) {
  if (!ids.length) return;
  const db = await getDb();
  await db
    .delete(schema.partners)
    .where(inArray(schema.partners.partnerId, ids));
  revalidatePath("/admin/partners");
}
