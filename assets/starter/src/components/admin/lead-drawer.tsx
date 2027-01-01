"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { X, Phone, Mail, Download, Check, MessageCircle, Trash2, Eye, Copy, TriangleAlert } from "lucide-react";
import { useLive } from "./live-store";
import { brand } from "@/site/brand";
import { FIGURE } from "@/site/business";
import { defaultLocale, t } from "@/i18n/config";
import { AttentionTag, StatusIcon } from "./status";
import { Confirm } from "./confirm";
import { Spinner } from "./spinner";
import { KIND_LABEL, STATUSES, attention, deadlineLabel, fullDate, figureLabel, leadTitle, localeLabel, phoneLinks, sectorLabel, shortName, statusLabel, usageLabel, type LeadEvent } from "./types";
import { _ } from "@/site/text/staff";

export function LeadDrawer({ id, onClose, staff, now }: { id: number | null; onClose: () => void; staff: string[]; now: number }) {
  const { byId, synced, setViewing, online, me } = useLive();
  const [shownId, setShownId] = useState<number | null>(id);
  if (id != null && id !== shownId) setShownId(id);   // keeps the content during the closing animation
  const lead = shownId != null ? byId.get(shownId) : undefined;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setViewing(id);
    return () => setViewing(null);
  }, [id, setViewing]);

  const viewers = online.filter((o) => o.leadId === shownId && o.name !== me?.name).map((o) => o.name);

  return (
    <Dialog.Root open={id != null} onOpenChange={(o, d) => {
      // Closing a notification on top of the panel must not close the panel.
      if (!o && (d.event?.target as HTMLElement | null)?.closest?.("[data-sonner-toaster]")) return;
      if (!o) onClose();
    }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="scrim" />
        <Dialog.Popup className="sheet sheet-end w-[min(540px,100vw)] bg-raised" data-lead-drawer initialFocus={closeRef}
          finalFocus={() => document.querySelector<HTMLElement>(`[data-lead-card="${shownId}"] > button, [data-lead-row="${shownId}"] button`) ?? true}>
          {lead ? <Detail key={lead.id} leadId={lead.id} viewers={viewers} staff={staff} now={now} closeRef={closeRef} /> : (
            <div className="p-6">
              <Dialog.Title className="text-[18px]">{synced ? _("Demande introuvable") : _("Chargement…")}</Dialog.Title>
              {synced && <p className="text-ink-2 mt-2">{_("Elle a peut-être été supprimée par un collègue.")}</p>}
              <Dialog.Close ref={closeRef} className="btn btn-ghost mt-5">{_("Fermer")}</Dialog.Close>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Detail({ leadId, viewers, staff, now, closeRef }: { leadId: number; viewers: string[]; staff: string[]; now: number; closeRef: React.RefObject<HTMLButtonElement | null> }) {
  const { byId, remove, update, me } = useLive();
  const lead = byId.get(leadId)!;
  const [events, setEvents] = useState<LeadEvent[] | "error" | null>(null);
  const [tries, setTries] = useState(0);
  const [asking, setAsking] = useState(false);
  const [copied, setCopied] = useState(false);
  const title = leadTitle(lead);
  const att = attention(lead, now);
  const links = lead.phone ? phoneLinks(lead.phone) : null;

  // History: reload whenever the lead's version moves (our change or someone else's).
  useEffect(() => {
    let off = false;
    const fail = () => { if (!off) setEvents((e) => (Array.isArray(e) ? e : "error")); };
    fetch(`/api/admin/leads/${leadId}`).then((r) => r.json()).then((d) => { if (!d.ok) fail(); else if (!off) setEvents(d.events); }).catch(fail);
    return () => { off = true; };
  }, [leadId, lead.version, tries]);

  const rows = ([
    [_("Société"), lead.company], [_("Téléphone"), lead.phone], [_("E-mail"), lead.email], [_("Ville"), lead.city], [_("Secteur"), sectorLabel(lead.sector)],
    [FIGURE ? t(FIGURE.label, brand.staffLanguage) : "", figureLabel(lead.figure)], [_("Usage"), usageLabel(lead.usage)], [lead.kind === "callback" ? _("Créneau préféré") : _("Délai"), deadlineLabel(lead.deadline)],
    [_("Modèle"), lead.product_slug], [_("Langue du client"), localeLabel(lead.locale)], [_("Envoyée depuis"), lead.source === "demo" ? _("Exemple (démo)") : lead.source],
  ] as [string, string | null][]).filter((r): r is [string, string] => !!r[1]);

  return (
    <>
      <header className="px-5 pt-4 pb-4 border-b">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-2 num">{_("{0} n° {1}, reçue le {2}", KIND_LABEL[lead.kind] ?? lead.kind, lead.id, fullDate(lead.created_at))}{att && <AttentionTag a={att} />}</p>
            <Dialog.Title className="text-[21px] mt-1 [overflow-wrap:anywhere]">{title}</Dialog.Title>
          </div>
          <Dialog.Close ref={closeRef} aria-label={_("Fermer la fiche")} className="btn-icon -me-1.5 -mt-1"><X size={20} strokeWidth={1.75} /></Dialog.Close>
        </div>
        {viewers.length > 0 && (
          <p className="mt-2 flex items-center gap-2 text-[13px] text-ink-2" data-drawer-viewers>
            <Eye size={15} strokeWidth={1.9} aria-hidden="true" /><span>{viewers.map(shortName).join(", ")} {viewers.length > 1 ? _("consultent aussi cette demande") : _("consulte aussi cette demande")}</span>
          </p>
        )}
        {(links || lead.email || lead.attachment) && (
          <div className="mt-3.5 flex flex-wrap gap-2">
            {links && <a href={links.tel} className="btn btn-primary max-sm:flex-1"><Phone size={16} strokeWidth={1.9} aria-hidden="true" />{" "}{_("Appeler")}</a>}
            {links && <a href={links.whatsapp} target="_blank" rel="noreferrer" className="btn btn-ghost max-sm:flex-1"><MessageCircle size={16} strokeWidth={1.9} aria-hidden="true" /> WhatsApp</a>}
            {lead.email && <a href={`mailto:${lead.email}?subject=${encodeURIComponent(_("{0}, votre demande n° {1}", brand.name, lead.id))}`} className={`btn ${links ? "btn-ghost" : "btn-primary"} max-sm:flex-1`}><Mail size={16} strokeWidth={1.9} aria-hidden="true" />{" "}{_("E-mail")}</a>}
            {lead.attachment && <a href={`/api/admin/leads/${lead.id}/attachment`} className="btn btn-ghost max-sm:flex-1" data-attachment><Download size={16} strokeWidth={1.9} aria-hidden="true" />{" "}{_("Pièce jointe")}</a>}
          </div>
        )}
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 grid grid-cols-[minmax(0,1fr)] gap-6 content-start">
        <section aria-label={_("Suivi")} className="grid gap-4">
          <div>
            <p id="drawer-status" className="field-label mb-1.5">{_("Statut")}</p>
            <div role="group" aria-labelledby="drawer-status" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5" data-drawer-status>
              {STATUSES.map((s) => {
                const on = lead.status === s.id;
                return (
                  <button key={s.id} type="button" aria-pressed={on} onClick={() => { if (!on) void update(lead.id, { status: s.id }); }}
                    className={`flex items-center gap-2 min-h-10 max-md:min-h-11 px-3 rounded-md text-[13.5px] text-start ${on ? "bg-blue-soft shadow-[inset_0_0_0_2px_var(--blue)] font-semibold" : "font-medium shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--control)]"}`}>
                    <StatusIcon status={s.id} />{s.one}{on && <Check size={15} strokeWidth={2.25} className="ms-auto text-blue" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="field">
            <label htmlFor="drawer-assignee" className="field-label">{_("Assignée à")}</label>
            <div className="flex gap-2">
              <select id="drawer-assignee" className="input" value={lead.assignee ?? ""} onChange={(e) => update(lead.id, { assignee: e.target.value || null })}>
                <option value="">{_("Personne")}</option>
                {[...new Set([...staff, ...(lead.assignee ? [lead.assignee] : [])])].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {me && lead.assignee !== me.name && <button type="button" className="btn btn-ghost" onClick={() => update(lead.id, { assignee: me.name })}>{_("Je m'en occupe")}</button>}
            </div>
          </div>
        </section>

        {lead.message && (
          <section>
            <h3 className="text-[15px] mb-1.5">{_("Message du client")}</h3>
            <p dir="auto" className="whitespace-pre-wrap [overflow-wrap:anywhere] bg-bg rounded-md px-3.5 py-3">{lead.message}</p>
          </section>
        )}

        <Notes leadId={leadId} />

        <section>
          <h3 className="text-[15px] mb-1">{_("Détails")}</h3>
          <dl className="num">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[132px_minmax(0,1fr)] gap-x-3 border-b last:border-0 py-1.5">
                <dt className="text-ink-2">{k}</dt>
                <dd className="[overflow-wrap:anywhere] flex items-center gap-2">
                  {k === _("Modèle") ? <a className="link" href={`/${defaultLocale}/products/${v}`} target="_blank" rel="noreferrer">{v.toUpperCase()}</a> : v}
                  {k === _("Téléphone") && (
                    <button type="button" aria-label={_("Copier le numéro")} title={_("Copier le numéro")} className="relative ms-auto text-ink-2 hover:text-ink after:absolute after:-inset-3.5 after:content-['']"
                      onClick={() => navigator.clipboard?.writeText(v).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }, () => {})}>
                      {copied ? <span className="inline-flex items-center gap-1 text-[12.5px] text-ok"><Check size={14} strokeWidth={2.25} aria-hidden="true" />{_("Copié")}</span> : <Copy size={15} strokeWidth={1.75} />}
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h3 className="text-[15px] mb-1">{_("Historique")}</h3>
          {events === "error" ? (
            <p className="text-ink-2">{_("L'historique n'a pas pu être chargé.")}{" "}<button type="button" className="link" onClick={() => setTries((n) => n + 1)}>{_("Réessayer")}</button></p>
          ) : events == null ? (
            <div className="grid gap-2.5" role="status" aria-label={_("Chargement de l'historique")}>{[70, 58, 46].map((w) => <div key={w} className="adm-skel h-4" style={{ width: `${w}%` }} />)}</div>
          ) : (
            <ol data-history>
              {events.map((e) => (
                <li key={e.id} className="flex items-baseline gap-3 py-1.5 border-b last:border-0">
                  <span className="min-w-0 flex-1">{describe(e)}</span>
                  <span className="text-[12.5px] text-ink-2 num text-end">{e.actor === "site" ? _("Site web") : shortName(e.actor)}, {fullDate(e.ts)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div><button type="button" className="btn btn-danger-ghost" onClick={() => setAsking(true)} data-delete><Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />{" "}{_("Supprimer la demande")}</button></div>
        <Confirm open={asking} onOpenChange={setAsking} danger title={_("Supprimer la demande de {0} ?", title)}
          text={_("Les coordonnées, les notes et l'historique seront effacés pour toute l'équipe. Cette action est définitive.")}
          confirmLabel={_("Supprimer")} onConfirm={() => void remove(lead.id)} />
      </div>
    </>
  );
}

/*
  Notes save when the field loses the focus (and when the panel closes). Nobody's text is ever dropped silently:
  if a colleague saved in the meantime, both versions are shown and the person chooses.
*/
function Notes({ leadId }: { leadId: number }) {
  const { byId, update } = useLive();
  const server = byId.get(leadId)?.notes ?? "";
  const [notes, setNotes] = useState(server);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [mine, setMine] = useState<string | null>(null);   // my text, kept aside after a refusal or a colleague's change
  const base = useRef(server);                             // the saved version my text started from
  const editing = useRef(false);
  const text = useRef(notes);
  const serverRef = useRef(server);
  useEffect(() => { serverRef.current = server; }, [server]);
  const put = (t: string) => { text.current = t; setNotes(t); };

  // Someone else changed the notes while we are not typing: take theirs.
  useEffect(() => { if (!editing.current) { text.current = server; setNotes(server); base.current = server; } }, [server]);

  async function save(force = false) {
    editing.current = false;
    const t = text.current, now = serverRef.current;
    if (!force && t === base.current) { put(now); base.current = now; return; }
    if (!force && now !== base.current && t !== now) { setMine(t); put(now); base.current = now; setState("idle"); return; }
    setState("saving");
    const ok = await update(leadId, { notes: t });
    setState(ok ? "saved" : "error");
    if (ok) { base.current = t; window.setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 1600); }
    else setMine(t);
  }
  const flush = useRef(save);
  useEffect(() => { flush.current = save; });
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (editing.current && text.current !== base.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => { window.removeEventListener("beforeunload", warn); if (editing.current && text.current !== base.current) void flush.current(); };
  }, []);

  const settle = (t: string) => { setMine(null); put(t); void save(true); };
  return (
    <section className="field">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="drawer-notes" className="text-[15px] font-bold font-display">{_("Notes internes")}</label>
        <span className="text-[12.5px] text-ink-2 inline-flex items-center gap-1.5" aria-live="polite" data-notes-state={state}>
          {state === "saving" && <><Spinner className="!size-3.5" />{" "}{_("Enregistrement…")}</>}
          {state === "saved" && <><Check size={14} strokeWidth={2.25} className="text-ok" aria-hidden="true" />{" "}{_("Enregistré")}</>}
          {state === "error" && <span className="text-danger font-medium">{_("Non enregistré")}</span>}
          {state === "idle" && _("Enregistrées en quittant le champ")}
        </span>
      </div>
      <textarea id="drawer-notes" className="input" rows={4} value={notes} dir="auto"
        onFocus={() => { editing.current = true; base.current = server; }}
        onChange={(e) => { editing.current = true; put(e.target.value); if (state === "error") setState("idle"); }}
        onBlur={() => void save()} placeholder={_("Ce qui a été dit au client, prochaine étape")} data-drawer-notes />
      {mine != null && mine !== server && (
        <div role="alert" className="rounded-md bg-warn-soft px-3.5 py-3 text-[13px]" data-notes-conflict>
          <p className="flex gap-2 font-semibold text-warn"><TriangleAlert size={16} strokeWidth={2} className="shrink-0 mt-px" aria-hidden="true" />{_("Votre texte n'a pas été enregistré")}</p>
          <p className="mt-1">{_("Le champ montre la version enregistrée. Voici la vôtre :")}</p>
          <p className="mt-1.5 whitespace-pre-wrap [overflow-wrap:anywhere] bg-white rounded-sm px-2.5 py-2 max-h-40 overflow-y-auto">{mine || _("(vide)")}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {server && <button type="button" className="btn btn-primary" onClick={() => settle(`${server}\n${mine}`)}>{_("Garder les deux")}</button>}
            <button type="button" className="btn btn-ghost" onClick={() => settle(mine)}>{server ? _("Remplacer par la mienne") : _("Enregistrer ma version")}</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setMine(null); setState("idle"); }}>{_("Ignorer la mienne")}</button>
          </div>
        </div>
      )}
    </section>
  );
}

function describe(e: LeadEvent) {
  switch (e.action) {
    case "created": return _("Demande reçue");
    case "status": return _("Statut : {0}", statusLabel(e.detail ?? ""));
    case "assign": return e.detail ? _("Assignée à {0}", shortName(e.detail)) : _("Assignation retirée");
    case "note": return _("Notes modifiées");
    default: return e.action;
  }
}
