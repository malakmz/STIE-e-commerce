// app/api/orders/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { getDb } from "@/db";
import { orderRequests } from "@/db/schema/orderRequests";
import { products } from "@/db/schema/products"; // <- import products to read productRef
import type { Attachment } from "@/lib/types";
import { makeRef } from "@/lib/ref";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL!;
const COMPANY_EMAIL = process.env.COMPANY_EMAIL!;
const FORCE_TO = process.env.RESEND_FORCE_TO || null;

// ---- Validation helpers ----
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RX = /^[0-9+()[\]\s.-]{6,}$/;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function makeTelHref(phone: string, defaultCountryCode = "+216") {
  // normalize to E.164-ish: +<country><nsn>
  let s = (phone || "").trim();
  s = s.replace(/\s+/g, "").replace(/[()\-\.]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (!s.startsWith("+")) {
    s = s.replace(/^0+/, "");
    s = defaultCountryCode + s;
  }
  // keep only leading + and digits
  const cleaned = "+" + s.replace(/^\++/, "").replace(/[^\d]/g, "");
  return cleaned;
}

function validateServer(input: {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  message: string;
  productId: string | null;
}) {
  const errors: Record<string, string> = {};
  if (!input.clientName || input.clientName.trim().length < 2)
    errors.clientName = "Veuillez saisir votre nom (min. 2 caractères).";
  if (!EMAIL_RX.test(input.clientEmail || ""))
    errors.clientEmail = "Adresse email invalide.";
  if (!PHONE_RX.test(input.clientPhone || ""))
    errors.clientPhone = "Numéro de téléphone invalide.";
  if (!input.message || input.message.trim().length < 10)
    errors.message = "Décrivez votre projet (min. 10 caractères).";
  return errors;
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const form = await request.formData();

    const clientName = String(form.get("clientName") ?? "");
    const clientEmail = String(form.get("clientEmail") ?? "");
    const clientPhone = String(form.get("clientPhone") ?? "");
    const message = String(form.get("message") ?? "");
    const productId = (form.get("productId") as string) || null;
    const productNameFromForm = (form.get("productName") as string) || null;
    const telHref = makeTelHref(clientPhone);
    // Validate fields + files
    const fieldErrors = validateServer({ clientName, clientEmail, clientPhone, message, productId });
    for (const [key, value] of form.entries()) {
      if (key.startsWith("attachment_") && value instanceof File) {
        if (value.size > MAX_FILE_BYTES) {
          fieldErrors.attachments = `Chaque fichier doit faire moins de ${MAX_FILE_BYTES / (1024 * 1024)} Mo.`;
          break;
        }
      }
    }
    if (Object.keys(fieldErrors).length) {
      return NextResponse.json({ error: "Invalid payload", errors: fieldErrors }, { status: 400 });
    }

    // Generate short human order ref (CMD-XXXXXX), ensure unique
    let orderRef = "";
    for (let i = 0; i < 5; i++) {
      const candidate = makeRef("CMD", 6);
      const existing = await db
        .select({ r: orderRequests.orderRef })
        .from(orderRequests)
        .where(eq(orderRequests.orderRef, candidate))
        .limit(1);
      if (existing.length === 0) {
        orderRef = candidate;
        break;
      }
    }
    if (!orderRef) throw new Error("Impossible de générer une référence unique.");

    // Look up product to get productRef (PRD-XXXXXX)
    let productRef: string | null = null;
    let productName: string | null = productNameFromForm;
    if (productId) {
      const row = await db
        .select({ ref: products.productRef, name: products.name })
        .from(products)
        .where(eq(products.productId, productId))
        .limit(1);
      if (row.length) {
        productRef = row[0].ref ?? null;
        productName = row[0].name ?? productName;
      }
    }

    // Collect attachments
    const emailAttachments: { filename: string; content: string }[] = [];
    const dbAttachments: Attachment[] = [];
    const attachmentFiles: string[] = [];

    for (const [key, value] of form.entries()) {
      if (key.startsWith("attachment_") && value instanceof File) {
        const buf = Buffer.from(await value.arrayBuffer());
        emailAttachments.push({
          filename: value.name,
          content: buf.toString("base64"), // Resend accepts base64 content
        });
        dbAttachments.push({
          name: value.name,
          url: "", // TODO: fill with R2/Spaces URL when you wire storage
          mimeType: value.type || undefined,
          size: value.size,
        });
        attachmentFiles.push(value.name);
      }
    }

    // Save order
    await db.insert(orderRequests).values({
      orderRequestId: `CMD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`, // long internal id if you still want it
      orderRef,
      clientName,
      clientEmail,
      clientPhone,
      message,
      status: "pending",
      orderDate: new Date(),
      productId, // nullable in schema
      attachments: dbAttachments,
    });

    // ---- Email Theme (emerald / clean) ----
    const brand = "#10B981"; // emerald
    const brandDark = "#059669";
    const text = "#0f172a"; // slate-900
    const subtext = "#475569"; // slate-600
    const card = "#ffffff";
    const bg = "#f6f9f7"; // very soft greenish bg
    const divider = "#e2e8f0"; // slate-200

    const wrapStart = `
      <div style="background:${bg};padding:24px 12px;">
        <div style="max-width:640px;margin:0 auto;background:${card};border:1px solid ${divider};border-radius:14px;overflow:hidden;font-family:Inter,Arial,sans-serif;color:${text}">
          <div style="background:linear-gradient(90deg, ${brand}, ${brandDark});padding:18px 22px;">
            <h1 style="margin:0;font-size:18px;line-height:1.3;color:#fff;">Impression & Emballage</h1>
          </div>
          <div style="padding:24px 22px">
    `;
    const wrapEnd = `
          </div>
          <div style="border-top:1px solid ${divider};padding:14px 22px;color:${subtext};font-size:12px">
            Cet email a été envoyé automatiquement. Merci de ne pas y répondre directement.
          </div>
        </div>
      </div>
    `;

    const refChip = (value: string, label = "Réf. commande") => `
      <div style="display:inline-block;background:${bg};border:1px solid ${brand};color:${brandDark};padding:6px 10px;border-radius:999px;font-weight:600;font-size:12px;margin:8px 0">
        ${label}: ${value}
      </div>`;

    const section = (title: string, bodyHtml: string) => `
      <div style="margin-top:18px">
        <h3 style="margin:0 0 8px 0;color:${text};font-size:16px">${title}</h3>
        <div style="border:1px solid ${divider};border-radius:12px;padding:16px;background:#ffffff">
          ${bodyHtml}
        </div>
      </div>`;

    const metaRow = (label: string, value: string) =>
      `<p style="margin:0 0 6px 0;color:${subtext};font-size:14px"><strong style="color:${text}">${label}:</strong> ${value}</p>`;

    // ---- Admin email
    const adminEmailHtml =
      wrapStart +
      `
        <h2 style="margin:0 0 8px 0;font-size:20px;color:${text}">Nouvelle demande de devis</h2>
        ${refChip(orderRef)}
        ${section(
          "Client",
          [
            metaRow("Nom", clientName),
            metaRow("Email", clientEmail),
            metaRow("Téléphone", `<a href="tel:${telHref}" style="color:${brandDark};text-decoration:none">${clientPhone}</a>`),
          ].join("")
        )}
        ${
          productName
            ? section(
                "Produit de référence",
                [
                  metaRow("Produit", productName),
                  metaRow("Réf. produit", productRef ?? "—"),
                ].join("")
              )
            : ""
        }
        ${section("Description du projet", `<div style="white-space:pre-wrap;color:${text};font-size:14px">${message}</div>`)}
        ${
          attachmentFiles.length
            ? section(
                `Pièces jointes (${attachmentFiles.length})`,
                `<ul style="margin:0;padding-left:18px;color:${text};font-size:14px">${attachmentFiles
                  .map((n) => `<li>${n}</li>`)
                  .join("")}</ul>`
              )
            : ""
        }
        ${section(
          "Réception",
          [
            metaRow("Date", new Date().toLocaleString("fr-FR")),
            metaRow("Référence", orderRef),
          ].join("")
        )}
      ` +
      wrapEnd;

    // ---- Client email
    const clientEmailHtml =
      wrapStart +
      `
        <h2 style="margin:0 0 8px 0;font-size:20px;color:${text}">Confirmation de votre demande de devis</h2>
        <p style="margin:0 0 8px 0;color:${subtext};font-size:14px">Bonjour ${clientName}, nous avons bien reçu votre demande. Conservez la référence ci-dessous pour le suivi.</p>
        ${refChip(orderRef, "Votre référence")}
        ${
          productName
            ? section(
                "Produit de référence",
                [
                  metaRow("Produit", productName),
                  metaRow("Réf. produit", productRef ?? "—"),
                ].join("")
              )
            : ""
        }
        ${section("Votre message", `<div style="white-space:pre-wrap;color:${text};font-size:14px">${message}</div>`)}
        ${
          attachmentFiles.length
            ? section(
                `Fichiers joints (${attachmentFiles.length})`,
                `<ul style="margin:0;padding-left:18px;color:${text};font-size:14px">${attachmentFiles
                  .map((n) => `<li>${n}</li>`)
                  .join("")}</ul>`
              )
            : ""
        }
        ${section(
          "Prochaines étapes",
          `<p style="margin:0;color:${subtext};font-size:14px">Notre équipe vous contactera dans les plus brefs délais avec un devis personnalisé. Pour toute question, répondez en mentionnant votre référence.</p>`
        )}
      ` +
      wrapEnd;

    const adminTo = FORCE_TO ?? COMPANY_EMAIL;
    const clientTo = FORCE_TO ?? clientEmail;

    const [adminSend, clientSend] = await Promise.all([
      resend.emails.send({
        from: FROM_EMAIL,
        to: adminTo,
        subject: `Nouvelle demande de devis — ${orderRef}`,
        html: adminEmailHtml,
        attachments: emailAttachments.length ? emailAttachments : undefined,
      }),
      resend.emails.send({
        from: FROM_EMAIL,
        to: clientTo,
        subject: `Confirmation de votre demande — ${orderRef}`,
        html: clientEmailHtml,
      }),
    ]);

    if (adminSend.error || clientSend.error) {
      const details = { admin: adminSend.error ?? null, client: clientSend.error ?? null };
      console.error("Resend send error(s):", details);
      return NextResponse.json({ error: "Email failed", details }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      orderRef,
      message: "Demande de devis envoyée avec succès",
    });
  } catch (err: any) {
    console.error("Unhandled error:", err);
    return NextResponse.json({ error: err?.message ?? "Erreur serveur" }, { status: 500 });
  }
}
