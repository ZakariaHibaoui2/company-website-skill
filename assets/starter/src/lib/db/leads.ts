import "server-only";
import { db } from "./index";

export type Lead = {
  id: number; kind: string; status: string; name: string | null; company: string | null; email: string | null;
  phone: string | null; city: string | null; sector: string | null; figure: string | null; usage: string | null;
  deadline: string | null; product_slug: string | null; message: string | null; attachment: string | null;
  locale: string | null; source: string | null; assignee: string | null; notes: string; version: number;
  created_at: number; updated_at: number;
};
export type LeadEvent = { id: number; lead_id: number; actor: string; action: string; detail: string | null; ts: number };

export function listLeads(): Lead[] {
  return db().prepare("SELECT * FROM leads ORDER BY created_at DESC LIMIT 2000").all() as unknown as Lead[];
}
export function getLead(id: number): Lead | undefined {
  return db().prepare("SELECT * FROM leads WHERE id = ?").get(id) as unknown as Lead | undefined;
}
export function leadEvents(id: number): LeadEvent[] {
  return db().prepare("SELECT * FROM lead_events WHERE lead_id = ? ORDER BY ts DESC, id DESC").all(id) as unknown as LeadEvent[];
}
/** Monotonic snapshot version: bumps on every lead write (max updated_at + count). */
export function leadsVersion(): number {
  const r = db().prepare("SELECT COALESCE(MAX(updated_at),0) AS m, COUNT(*) AS n FROM leads").get() as { m: number; n: number };
  return r.m + r.n;
}
export function addEvent(leadId: number, actor: string, action: string, detail: string | null) {
  db().prepare("INSERT INTO lead_events (lead_id,actor,action,detail,ts) VALUES (?,?,?,?,?)").run(leadId, actor, action, detail, Date.now());
}
