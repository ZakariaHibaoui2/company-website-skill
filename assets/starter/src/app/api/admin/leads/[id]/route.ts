import { NextResponse } from "next/server";
import { db, LEAD_STATUSES } from "@/lib/db";
import { getLead, leadEvents } from "@/lib/db/leads";

const lastActor = (id: number) =>
  (db().prepare("SELECT actor FROM lead_events WHERE lead_id = ? ORDER BY ts DESC, id DESC LIMIT 1").get(id) as { actor: string } | undefined)?.actor ?? null;
import { requireStaff, sameOrigin } from "@/lib/auth/session";
import { publish } from "@/lib/realtime/bus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: RouteContext<"/api/admin/leads/[id]">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  const id = Number((await ctx.params).id);
  const lead = getLead(id);
  if (!lead) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  return NextResponse.json({ ok: true, lead, events: leadEvents(id) });
}

/*
  Optimistic concurrency: the client sends the version it last saw. If someone else saved in between,
  the conditional UPDATE matches 0 rows and we answer 409 with the current lead so the client can roll back.
*/
export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/leads/[id]">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const id = Number((await ctx.params).id);
  const b = (await req.json().catch(() => ({}))) as { status?: string; assignee?: string | null; notes?: string; version?: number };
  const current = getLead(id);
  if (!current) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  if (typeof b.version !== "number") return NextResponse.json({ ok: false, error: "version_required" }, { status: 400 });
  if (b.status !== undefined && !(LEAD_STATUSES as readonly string[]).includes(b.status))
    return NextResponse.json({ ok: false, error: "status" }, { status: 400 });
  if (b.notes !== undefined && String(b.notes).length > 20000) return NextResponse.json({ ok: false, error: "notes" }, { status: 400 });
  if (b.assignee != null) {
    const exists = db().prepare("SELECT 1 FROM staff WHERE name = ?").get(String(b.assignee));
    if (!exists) return NextResponse.json({ ok: false, error: "assignee" }, { status: 400 });
  }

  const sets: string[] = [];
  const vals: (string | number | null)[] = [];
  const events: [string, string | null][] = [];
  if (b.status !== undefined && b.status !== current.status) { sets.push("status = ?"); vals.push(b.status); events.push(["status", b.status]); }
  if (b.assignee !== undefined && (b.assignee ?? null) !== current.assignee) { sets.push("assignee = ?"); vals.push(b.assignee ?? null); events.push(["assign", b.assignee ?? null]); }
  if (b.notes !== undefined && b.notes !== current.notes) { sets.push("notes = ?"); vals.push(String(b.notes)); events.push(["note", String(b.notes).slice(0, 140)]); }

  if (b.version !== current.version) return NextResponse.json({ ok: false, error: "conflict", lead: current, by: lastActor(id) }, { status: 409 });
  if (!sets.length) return NextResponse.json({ ok: true, lead: current });

  const now = Date.now();
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const r = d.prepare(`UPDATE leads SET ${sets.join(", ")}, version = version + 1, updated_at = ? WHERE id = ? AND version = ?`)
      .run(...vals, now, id, b.version);
    if (Number(r.changes) === 0) {
      d.exec("ROLLBACK");
      return NextResponse.json({ ok: false, error: "conflict", lead: getLead(id), by: lastActor(id) }, { status: 409 });
    }
    const ins = d.prepare("INSERT INTO lead_events (lead_id,actor,action,detail,ts) VALUES (?,?,?,?,?)");
    for (const [action, detail] of events) ins.run(id, s.name, action, detail, now);
    d.exec("COMMIT");
  } catch (e) {
    try { d.exec("ROLLBACK"); } catch {}
    console.error("[admin/leads PATCH]", e);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
  const lead = getLead(id)!;
  publish({ type: "lead.updated", lead, actor: s.name });
  return NextResponse.json({ ok: true, lead });
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/admin/leads/[id]">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const id = Number((await ctx.params).id);
  const r = db().prepare("DELETE FROM leads WHERE id = ?").run(id);
  if (Number(r.changes) === 0) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  publish({ type: "lead.deleted", id, actor: s.name });
  return NextResponse.json({ ok: true });
}
