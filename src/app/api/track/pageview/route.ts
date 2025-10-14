import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/db";
import { analyticsPageViews } from "@/db/schema/analytics";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { path, referrer, ua, visitorHash } = await req.json();
    if (!path || !visitorHash) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const db = await getDb();
    await db.insert(analyticsPageViews).values({
      id: randomUUID(),
      ts: new Date(),
      path: String(path).slice(0, 512),
      referrer: referrer ? String(referrer).slice(0, 512) : null,
      ua: ua ? String(ua).slice(0, 255) : null,
      country: null,
      visitorHash: String(visitorHash),
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Never break navigation
    return NextResponse.json({ ok: true });
  }
}