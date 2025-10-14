// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Small helper to hash a string on the Edge runtime
async function sha256Hex(input: string) {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(input));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default withAuth(
  // Make this async so we can await sha256
  async function middleware(req) {
    // ---- PAGEVIEW TRACKING (admin area only because of matcher below) ----
    try {
      if (req.method === "GET") {
        const ua = req.headers.get("user-agent") || "";

        // Skip obvious bots/crawlers
        if (!/(bot|crawler|spider|crawling)/i.test(ua)) {
          const url = req.nextUrl;
          const path = url.pathname + (url.search || "");
          const referrer = req.headers.get("referer") || "";

          // Best-effort IP (works on Vercel/most proxies)
          const ip =
            req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            (req as any).ip ||
            "0.0.0.0";

          // Anonymous daily hash: one "visitor" per day
          const day = new Date().toISOString().slice(0, 10);
          const visitorHash = await sha256Hex(`${ip}|${ua}|${day}`);

          const endpoint = new URL("/api/track/pageview", url.origin);
          fetch(endpoint.toString(), {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ path, referrer, ua, visitorHash }),
            // do not block the request lifecycle
            keepalive: true,
          }).catch(() => {});
        }
      }
    } catch {
      // never break navigation if tracking fails
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Protect all routes under /admin
        if (req.nextUrl.pathname.startsWith("/admin")) {
          return token?.role === "admin";
        }
        return true;
      },
    },
  }
);

// Track ONLY the admin area (no API/assets here, so no infinite loops)
export const config = {
  matcher: ["/admin/:path*"],
};
