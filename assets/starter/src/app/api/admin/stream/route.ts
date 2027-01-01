import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { COOKIE, readToken } from "@/lib/auth/session";
import { listLeads, leadsVersion } from "@/lib/db/leads";
import { subscribe, type BusEvent } from "@/lib/realtime/bus";
import { join, leave, online } from "@/lib/realtime/presence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
  Back-office live stream (Server-Sent Events).
  1. `hello`  {connId, me, leads, version, online}: a FULL snapshot on every (re)connect, so a client that was
     offline never misses a change: it simply replaces its state with the snapshot.
  2. `lead.created` / `lead.updated` / `lead.deleted` / `presence`: forwarded from the in-process bus.
  3. `ping` event every 15 s keeps proxies from closing the socket; the client treats 35 s of silence as dead.
*/
export async function GET(req: Request) {
  const token = (await cookies()).get(COOKIE)?.value;
  const me = readToken(token);
  if (!me) return new Response("unauthorized", { status: 401 });
  const connId = randomUUID();
  const enc = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          cleanup();
        }
      };
      controller.enqueue(enc.encode("retry: 1500\n\n"));
      join(connId, me.name);
      send("hello", { connId, me: { name: me.name, role: me.role }, leads: listLeads(), version: leadsVersion(), online: online() });
      const unsub = subscribe((e: BusEvent) => send(e.type, e));
      const ping = setInterval(() => {
        if (closed) return;
        if (!readToken(token)) return cleanup();   // account removed, password changed or session over
        send("ping", Date.now());
      }, 15_000);
      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(ping);
        unsub();
        leave(connId);
        try { controller.close(); } catch {}
      };
      req.signal.addEventListener("abort", () => cleanup());
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
