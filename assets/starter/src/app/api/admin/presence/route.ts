import { requireStaff, sameOrigin } from "@/lib/auth/session";
import { focus } from "@/lib/realtime/presence";

export const runtime = "nodejs";

// {connId, leadId|null}: which lead this tab is looking at. Ephemeral, never stored.
export async function POST(req: Request) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { connId?: string; leadId?: number | null };
  const ok = b.connId ? focus(b.connId, s.name, typeof b.leadId === "number" ? b.leadId : null) : false;
  return new Response(null, { status: ok ? 204 : 404 });
}
