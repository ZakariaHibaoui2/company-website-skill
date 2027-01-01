import "server-only";
import { EventEmitter } from "node:events";

/*
  In-process realtime bus for the back-office. Every mutation of a lead publishes an event;
  the SSE route (/api/admin/stream) forwards it to every connected employee session.
  One server process = one bus (dev server and `next start` are single-process).
  If the site is ever scaled to several processes, replace publish/subscribe with Postgres LISTEN/NOTIFY or Redis.
*/

export type BusEvent =
  | { type: "lead.created"; lead: unknown }
  | { type: "lead.updated"; lead: unknown; actor: string }
  | { type: "lead.deleted"; id: number; actor: string }
  | { type: "presence"; online: { name: string; leadId: number | null }[] };

const g = globalThis as unknown as { __sitebus?: EventEmitter };
const bus = g.__sitebus ?? (g.__sitebus = new EventEmitter().setMaxListeners(500));

export function publish(e: BusEvent) {
  bus.emit("event", e);
}

export function subscribe(fn: (e: BusEvent) => void) {
  bus.on("event", fn);
  return () => bus.off("event", fn);
}
