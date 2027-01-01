import "server-only";
import { publish } from "./bus";

/*
  Presence registry (ephemeral; never stored in the DB). One entry per open SSE connection.
  A staff member with two tabs appears once; "viewing" = the lead open in their most recently focused tab.
*/
type Conn = { connId: string; name: string; leadId: number | null; ts: number };
const g = globalThis as unknown as { __sitepresence?: Map<string, Conn> };
const conns: Map<string, Conn> = g.__sitepresence ?? (g.__sitepresence = new Map());

export function online() {
  const byName = new Map<string, { name: string; leadId: number | null; ts: number }>();
  for (const c of conns.values()) {
    const prev = byName.get(c.name);
    if (!prev || c.ts > prev.ts) byName.set(c.name, { name: c.name, leadId: c.leadId, ts: c.ts });
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name)).map(({ name, leadId }) => ({ name, leadId }));
}
function broadcast() {
  publish({ type: "presence", online: online() });
}
export function join(connId: string, name: string) {
  conns.set(connId, { connId, name, leadId: null, ts: Date.now() });
  broadcast();
}
export function leave(connId: string) {
  if (conns.delete(connId)) broadcast();
}
export function focus(connId: string, name: string, leadId: number | null) {
  const c = conns.get(connId);
  if (!c || c.name !== name) return false;
  c.leadId = leadId;
  c.ts = Date.now();
  broadcast();
  return true;
}
