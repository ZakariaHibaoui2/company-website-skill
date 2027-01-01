"use client";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Flash, LastChange, Lead, LeadPatch, Online } from "./types";
import { statusLabel } from "./types";
import { _ } from "@/site/text/staff";

/*
  Back-office live state.
  Truth = `server` (last state confirmed by the server, from the SSE snapshot or events).
  View  = server + `pending` optimistic overlays (one per lead while its PATCH is in flight).
  Every (re)connect gets a full snapshot; leads whose version moved while we were away flash.
  Changes to the same lead made in quick succession are sent one after the other, so a person can never
  be in conflict with themselves (notes saved on blur, then a click on a status).
*/
type Conn = "connecting" | "live" | "reconnecting";

type Ctx = {
  me: { name: string; role: string } | null;
  leads: Lead[];
  byId: Map<number, Lead>;
  online: Online[];
  conn: Conn;
  /** false until the first snapshot has arrived: "no requests" and "not loaded" are different things */
  synced: boolean;
  /** when the connection dropped, null while live */
  lostAt: number | null;
  flashes: Map<number, Flash>;
  lastChange: Map<number, LastChange>;
  update: (id: number, patch: LeadPatch, opts?: { quiet?: boolean }) => Promise<boolean>;
  remove: (id: number) => Promise<boolean>;
  setViewing: (leadId: number | null) => void;
};
const LiveCtx = createContext<Ctx | null>(null);
export const useLive = () => {
  const c = useContext(LiveCtx);
  if (!c) throw new Error("useLive outside LiveProvider");
  return c;
};

export function LiveProvider({ children, lastChanges }: { children: React.ReactNode; lastChanges: LastChange[] }) {
  const router = useRouter();
  const [server, setServer] = useState<Map<number, Lead>>(new Map());
  const [pending, setPending] = useState<Map<number, LeadPatch>>(new Map());
  const [online, setOnline] = useState<Online[]>([]);
  const [me, setMe] = useState<Ctx["me"]>(null);
  const [conn, setConnState] = useState<Conn>("connecting");
  const [synced, setSynced] = useState(false);
  const [lostAt, setLostAt] = useState<number | null>(null);
  const [liveChange, setLastChange] = useState<Map<number, LastChange>>(new Map());
  const queue = useRef(new Map<number, Promise<number | null>>());
  const [flashes, setFlashes] = useState<Map<number, Flash>>(new Map());
  const connId = useRef<string | null>(null);
  const viewing = useRef<number | null>(null);
  const meRef = useRef<string | null>(null);
  const serverRef = useRef(server);
  useLayoutEffect(() => { serverRef.current = server; }, [server]);
  const setConn = useCallback((c: Conn) => {
    setConnState(c);
    setLostAt((t) => (c === "reconnecting" ? t ?? Date.now() : null));
  }, []);

  const flash = useCallback((id: number, f: Flash) => {
    setFlashes((m) => new Map(m).set(id, f));
    window.setTimeout(() => setFlashes((m) => {
      if (m.get(id)?.ts !== f.ts) return m;
      const n = new Map(m); n.delete(id); return n;
    }), 4000);
  }, []);

  const postPresence = useCallback(() => {
    if (!connId.current) return;
    fetch("/api/admin/presence", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ connId: connId.current, leadId: viewing.current }),
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let es: EventSource | null = null;
    let last = Date.now();
    let first = true;
    let stopped = false;

    const open = () => {
      es?.close();
      es = new EventSource("/api/admin/stream");
      es.addEventListener("hello", (ev) => {
        last = Date.now();
        const d = JSON.parse((ev as MessageEvent).data) as { connId: string; me: Ctx["me"]; leads: Lead[]; online: Online[] };
        connId.current = d.connId;
        meRef.current = d.me?.name ?? null;
        setMe(d.me);
        setOnline(d.online);
        const prev = serverRef.current;
        const next = new Map(d.leads.map((l) => [l.id, l]));
        if (!first) {
          let moved = false;
          // Catch-up after a disconnect: flash what changed while we were away.
          for (const l of d.leads) {
            const p = prev.get(l.id);
            if (!p) flash(l.id, { actor: null, kind: "created", ts: Date.now() });
            else if (p.version !== l.version) { moved = true; flash(l.id, { actor: null, kind: "updated", ts: Date.now() }); }
          }
          if (moved) router.refresh(); // the snapshot does not say who: reload the names
        }
        first = false;
        setServer(next);
        setSynced(true);
        setConn("live");
        if (viewing.current != null) postPresence();
      });
      es.addEventListener("ping", () => { last = Date.now(); });
      es.addEventListener("presence", (ev) => {
        last = Date.now();
        setOnline((JSON.parse((ev as MessageEvent).data) as { online: Online[] }).online);
      });
      es.addEventListener("lead.created", (ev) => {
        last = Date.now();
        const { lead } = JSON.parse((ev as MessageEvent).data) as { lead: Lead };
        setServer((m) => new Map(m).set(lead.id, lead));
        flash(lead.id, { actor: null, kind: "created", ts: Date.now() });
      });
      es.addEventListener("lead.updated", (ev) => {
        last = Date.now();
        const { lead, actor } = JSON.parse((ev as MessageEvent).data) as { lead: Lead; actor: string };
        setServer((m) => {
          const cur = m.get(lead.id);
          if (cur && cur.version >= lead.version) return m; // stale or duplicate delivery
          return new Map(m).set(lead.id, lead);
        });
        setLastChange((m) => ((m.get(lead.id)?.ts ?? 0) > lead.updated_at ? m : new Map(m).set(lead.id, { id: lead.id, actor, ts: lead.updated_at })));
        if (actor !== meRef.current) flash(lead.id, { actor, kind: "updated", ts: Date.now() });
      });
      es.addEventListener("lead.deleted", (ev) => {
        last = Date.now();
        const { id, actor } = JSON.parse((ev as MessageEvent).data) as { id: number; actor: string };
        // The board announces who deleted it and closes the panel if it was open.
        window.dispatchEvent(new CustomEvent("site:lead-removed", { detail: { id, actor } }));
        setServer((m) => { const n = new Map(m); n.delete(id); return n; });
      });
      es.onerror = () => {
        if (stopped) return;
        setConn("reconnecting");
        if (es?.readyState === EventSource.CLOSED) {
          // Closed for good (e.g. 401 after logout/expiry): check the session, else retry.
          fetch("/api/admin/me").then((r) => {
            // a full page load on purpose: nothing of the signed-in session stays in memory
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            if (r.status === 401) window.location.href = "/admin/login";
            else window.setTimeout(open, 1500 + Math.random() * 1500);
          }).catch(() => window.setTimeout(open, 3000));
        }
      };
    };

    open();
    // Watchdog: the server pings every 15 s. 35 s of silence = dead socket (sleeping laptop, proxy).
    const dog = window.setInterval(() => {
      if (!navigator.onLine) return;
      if (Date.now() - last > 35_000) { last = Date.now(); setConn("reconnecting"); open(); }
    }, 5000);
    const onOnline = () => { last = Date.now(); open(); };
    // Browser says the network is gone: drop the socket now (it may otherwise hang half-open),
    // and reopen as soon as it is back. The fresh `hello` snapshot replays everything we missed.
    const onOffline = () => { es?.close(); setConn("reconnecting"); };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      stopped = true;
      es?.close();
      window.clearInterval(dog);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [flash, postPresence, router, setConn]);

  const update = useCallback(async (id: number, patch: LeadPatch, opts?: { quiet?: boolean }) => {
    const base = serverRef.current.get(id);
    if (!base) return false;
    setPending((m) => new Map(m).set(id, { ...(m.get(id) ?? {}), ...patch }));
    const before = queue.current.get(id);
    let release: (version: number | null) => void = () => {};
    const turn = new Promise<number | null>((res) => { release = res; });
    queue.current.set(id, turn);
    let saved: number | null = null;
    // The overlay goes only when the last change in the queue is settled.
    const clear = () => {
      if (queue.current.get(id) !== turn) return;
      setPending((m) => { const n = new Map(m); n.delete(id); return n; });
    };
    try {
      const version = (before ? await before : null) ?? base.version;
      const r = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...patch, version }),
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; lead?: Lead; by?: string | null };
      if (d.lead) {
        const lead = d.lead;
        if (r.ok) saved = lead.version;
        setServer((m) => {
          const cur = m.get(id);
          return cur && cur.version > lead.version ? m : new Map(m).set(id, lead);
        });
      }
      clear();
      if (r.status === 409 && d.lead) {
        const who = d.by && d.by !== meRef.current && d.by !== "site" ? d.by : _("Un collègue");
        const what = patch.status
          ? _("Le statut reste « {0} ».", statusLabel(d.lead.status))
          : patch.notes !== undefined ? _("Votre texte n'est pas perdu : choisissez la version à garder dans la fiche.") : _("Votre modification a été annulée.");
        toast.error(_("{0} a modifié « {1} » juste avant vous", who, d.lead.name ?? _("cette demande")), {
          description: _("{0} Vérifiez la version à jour puis recommencez si besoin.", what),
          duration: 7000,
        });
        return false;
      }
      if (!r.ok) {
        toast.error(_("Modification non enregistrée"), { description: _("Le serveur n'a pas répondu correctement. La carte est revenue à son état précédent."), duration: 6000 });
        return false;
      }
      if (!opts?.quiet && patch.status === "won") toast.success(_("« {0} » marquée gagnée", d.lead?.name ?? _("Demande")), { duration: 3000 });
      return true;
    } catch {
      clear();
      toast.error(_("Connexion perdue"), { description: _("La modification n'a pas pu être envoyée et a été annulée. Réessayez quand le réseau revient."), duration: 6000 });
      return false;
    } finally {
      release(saved);
      if (queue.current.get(id) === turn) queue.current.delete(id);
    }
  }, []);

  const remove = useCallback(async (id: number) => {
    try {
      const r = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
      if (!r.ok && r.status !== 404) throw new Error();
      return true;
    } catch {
      toast.error(_("Suppression impossible"), { description: _("La demande n'a pas été supprimée. Réessayez dans un instant.") });
      return false;
    }
  }, []);

  const setViewing = useCallback((leadId: number | null) => {
    viewing.current = leadId;
    postPresence();
  }, [postPresence]);

  // Who changed what last: the list from the server, then what the live stream added since.
  const lastChange = useMemo(() => {
    const m = new Map(lastChanges.map((l) => [l.id, l]));
    for (const [id, l] of liveChange) if ((m.get(id)?.ts ?? 0) <= l.ts) m.set(id, l);
    return m;
  }, [lastChanges, liveChange]);

  const value = useMemo<Ctx>(() => {
    const byId = new Map<number, Lead>();
    for (const [id, l] of server) {
      const p = pending.get(id);
      byId.set(id, p ? { ...l, ...p } : l);
    }
    const leads = [...byId.values()].sort((a, b) => b.created_at - a.created_at);
    return { me, leads, byId, online, conn, synced, lostAt, flashes, lastChange, update, remove, setViewing };
  }, [server, pending, me, online, conn, synced, lostAt, flashes, lastChange, update, remove, setViewing]);

  return <LiveCtx.Provider value={value}>{children}</LiveCtx.Provider>;
}
