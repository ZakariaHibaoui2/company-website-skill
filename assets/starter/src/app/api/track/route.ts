import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Analytics beacon. The client only calls this after cookie consent. Always 204, never blocks the page.
const KINDS = new Set(["pageview", "whatsapp", "call", "form_submit", "download"]);

export async function POST(req: Request) {
  try {
    const text = await req.text(); // works for fetch JSON and navigator.sendBeacon (text/plain)
    const b = JSON.parse(text || "{}") as { kind?: string; path?: string; detail?: string };
    if (b.kind && KINDS.has(b.kind)) {
      db().prepare("INSERT INTO events_log (kind,path,detail,ts) VALUES (?,?,?,?)")
        .run(b.kind, String(b.path ?? "").slice(0, 300), b.detail == null ? null : String(b.detail).slice(0, 300), Date.now());
    }
  } catch {}
  return new Response(null, { status: 204 });
}
