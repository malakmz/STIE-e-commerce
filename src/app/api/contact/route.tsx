// app/api/contact/route.ts
import { type NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { sql } from "drizzle-orm";
import { getDb } from "@/db"; // must return drizzle() for mysql2 driver

export const runtime = "nodejs"; // ✅ important for Resend + mysql

const resend = new Resend(process.env.RESEND_API_KEY);

type ContactType = "existing-order" | "general-contact";

interface RequestData {
  client_name: string;
  client_phone: string;
  client_email: string;
  contact_type: ContactType;
  order_request_id?: string;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    const data = (await request.json()) as RequestData;

    // ---- Validation
    if (
      !data.client_name?.trim() ||
      !data.client_phone?.trim() ||
      !data.client_email?.trim() ||
      !data.message?.trim()
    ) {
      return NextResponse.json(
        { error: "Tous les champs obligatoires doivent être remplis" },
        { status: 400 }
      );
    }
    if (
      data.contact_type === "existing-order" &&
      !data.order_request_id?.trim()
    ) {
      return NextResponse.json(
        { error: "Le numéro de commande est requis pour ce type de demande" },
        { status: 400 }
      );
    }

    // ---- Build follow-up id
    const follow_up_request_id = `REQ_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 11)}`;

    // ---- Email
    const subject =
      data.contact_type === "existing-order"
        ? `Demande concernant la commande ${data.order_request_id}`
        : "Nouvelle demande de contact";

    const html = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; background-color:#f9fafb; padding:20px;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden;">
      
      <div style="background:#cef5d3; color:#000000; padding:16px 24px;">
        <h2 style="margin:0; font-size:20px;">Nouvelle demande de contact</h2>
      </div>
      
      <div style="padding:24px;">
        <p style="margin:0 0 12px;">
          <strong>ID de suivi:</strong> ${follow_up_request_id}
        </p>
        <p style="margin:0 0 20px;">
          <strong>Type de demande:</strong> ${
            data.contact_type === "existing-order"
              ? "Commande existante"
              : "Contact général"
          }
        </p>
        
        <h3 style="margin:0 0 8px; font-size:16px; color:#111827;">Informations du client</h3>
        <table style="width:100%; border-collapse:collapse; margin-bottom:20px;">
          <tr>
            <td style="padding:6px 0; width:150px; color:#6b7280;"><strong>Nom:</strong></td>
            <td>${escapeHtml(data.client_name)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0; color:#6b7280;"><strong>Téléphone:</strong></td>
            <td>${escapeHtml(data.client_phone)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0; color:#6b7280;"><strong>Email:</strong></td>
            <td>${escapeHtml(data.client_email)}</td>
          </tr>
          ${
            data.order_request_id
              ? `<tr>
                  <td style="padding:6px 0; color:#6b7280;"><strong>Commande:</strong></td>
                  <td>${escapeHtml(data.order_request_id)}</td>
                </tr>`
              : ""
          }
        </table>

        <h3 style="margin:0 0 8px; font-size:16px; color:#111827;">Message</h3>
        <div style="padding:12px; background:#f3f4f6; border-radius:6px; border:1px solid #e5e7eb; color:#111827;">
          ${escapeHtml(data.message).replace(/\n/g, "<br>")}
        </div>
      </div>

      <div style="background:#f9fafb; padding:12px 24px; font-size:12px; color:#6b7280; text-align:center;">
        Cet email a été généré automatiquement depuis le formulaire de contact.
      </div>
    </div>
  </div>
`;

    // Send email first (optional order)
    await resend.emails.send({
      from: process.env.FROM_EMAIL || "Acme <onboarding@resend.dev>",
      to: process.env.COMPANY_EMAIL || "cyrinegaaloul6@gmail.com",
      subject,
      html,
      replyTo: data.client_email,
    });

    // ---- DB insert (Drizzle + SQL)
    const db = await getDb();

    // IMPORTANT: Insert ALL not-null columns your table requires.
    // Adjust columns below to match your actual schema.
    await db.execute(sql`
      INSERT INTO follow_up_requests
        (follow_up_request_id, client_name, client_phone, client_email, contact_type, order_request_id, message)
      VALUES
        (${follow_up_request_id},
         ${data.client_name.trim()},
         ${data.client_phone.trim()},
         ${data.client_email.trim()},
         ${data.contact_type},
         ${
           data.contact_type === "existing-order"
             ? data.order_request_id!.trim()
             : null
         },
         ${data.message.trim()}
        )
    `);

    return NextResponse.json({
      success: true,
      follow_up_request_id,
      message: "Votre demande a été envoyée avec succès",
    });
  } catch (err: any) {
    // Log full error to server console
    console.error("CONTACT API ERROR:", err);

    // In dev, send the message back to help debug; in prod use generic
    const msg =
      process.env.NODE_ENV !== "production"
        ? err?.message || "Erreur interne du serveur"
        : "Erreur interne du serveur";

    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/** Simple HTML escaper to avoid breaking markup */
function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
