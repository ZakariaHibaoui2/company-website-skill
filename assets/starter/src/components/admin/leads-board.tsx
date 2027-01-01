"use client";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LayoutGroup } from "motion/react";
import { toast } from "sonner";
import { Columns3, Download, SlidersHorizontal, Inbox, Rows3, SearchX, ServerCrash } from "lucide-react";
import { useLive } from "./live-store";
import { LeadCard } from "./lead-card";
import { LeadsTable, type Sort } from "./leads-table";
import { LeadDrawer } from "./lead-drawer";
import { Notice, SearchField, TopBar } from "./topbar";
import { TabBar } from "./tabs";
import { StatusIcon } from "./status";
import { useMedia } from "./use-media";
import { brand } from "@/site/brand";
import { FIGURE } from "@/site/business";
import { t, type Text } from "@/i18n/config";
import { slugify } from "@/lib/db/content-schema";
import { _, staffLocale } from "@/site/text/staff";
import { STATUSES, KIND_LABEL, attention, deadlineLabel, leadTitle, localeLabel, sectorLabel, shortName, statusLabel, usageLabel, type Lead } from "./types";

const say = (x: Text) => t(x, brand.staffLanguage);
const FIGURE_DESC = FIGURE ? `${say(FIGURE.label)}, 9 → 1` : "";
const RECENT_KEY = "site-admin-recent-filters";
const COLUMN_PAGE = 30;
const NOBODY: string[] = [];
type View = "board" | "table";
const SORTS = [["created-desc", _("Plus récentes")], ["created-asc", _("Plus anciennes")], ["updated-desc", _("Dernière activité")], ...(FIGURE ? [["figure-desc", FIGURE_DESC]] : []), ["name-asc", _("Nom, A à Z")]];

/** The column under the pointer. The dragged card itself is skipped. */
function columnUnder(id: number, x: number, y: number) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (el.closest(`[data-lead-card="${id}"]`)) continue;
    const c = el.closest<HTMLElement>("[data-column]")?.dataset.column;
    if (c) return c;
  }
  return null;
}

export function LeadsBoard({ staff }: { staff: string[] }) {
  const { leads, byId, conn, synced, flashes, lastChange, online, me, update } = useLive();
  const router = useRouter();
  const params = useSearchParams();
  const openId = Number(params.get("lead")) || null;
  const [view, setView] = useState<View>("board");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [who, setWho] = useState("");          // "" | "me" | "none" | a name
  const [late, setLate] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);   // phones: the filters unfold on demand
  const [sort, setSort] = useState<Sort>({ key: "created", dir: "desc" });
  const [recent, setRecent] = useState<string[]>([]);
  const [column, setColumn] = useState<string>("new");   // phones show one status at a time
  const [caps, setCaps] = useState<Record<string, number>>({});
  const [dragging, setDragging] = useState<number | null>(null);
  const [overCol, setOverCol] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const refocus = useRef<{ id: number; status: string } | null>(null);
  const phone = useMedia("(max-width: 767px)");
  const canDrag = useMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
  const dq = useDeferredValue(q);
  const myName = me?.name;

  const open = useCallback((id: number | null) => {
    const sp = new URLSearchParams(params.toString());
    if (id == null) sp.delete("lead"); else sp.set("lead", String(id));
    router.replace(`/admin${sp.size ? `?${sp}` : ""}`, { scroll: false });
  }, [params, router]);

  useEffect(() => {
    const on = (e: Event) => {
      const { id, actor } = (e as CustomEvent<{ id: number; actor: string }>).detail;
      const l = byId.get(id);
      const name = l ? _("« {0} »", leadTitle(l)) : _("n° {0}", id);
      if (actor && actor !== me?.name) toast(_("{0} a supprimé la demande {1}", shortName(actor), name));
      else toast.success(_("Demande {0} supprimée", name));
      if (Number(new URLSearchParams(window.location.search).get("lead")) === id) open(null);
    };
    window.addEventListener("site:lead-removed", on);
    return () => window.removeEventListener("site:lead-removed", on);
  });

  useEffect(() => {
    // Saved preferences exist only in the browser: read them once after the first paint.
    try { setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]")); } catch {}
    try { const v = localStorage.getItem("site-admin-view"); if (v === "table" || v === "board") setView(v); } catch {}
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const remember = useCallback((term: string) => {
    const t = term.trim();
    if (t.length < 2) return;
    setRecent((r) => {
      const next = [t, ...r.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const filtered = useMemo(() => {
    const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const needle = fold(dq.trim());
    const digits = needle.replace(/[\s.+()-]/g, "");
    const list = leads.filter((l) => {
      if (kind && l.kind !== kind) return false;
      if (who === "me" ? l.assignee !== myName : who === "none" ? l.assignee : who && l.assignee !== who) return false;
      if (late && attention(l, now)?.tone !== "late") return false;
      if (!needle) return true;
      // "0611…" also finds "+212 611…"
      if (/^\d{3,}$/.test(digits) && l.phone?.replace(/\D/g, "").includes(digits.replace(/^0(?=\d{3})/, ""))) return true;
      return [l.name, l.company, l.email, l.city, l.message, l.notes, l.figure, l.product_slug, String(l.id)].some((v) => v && fold(v).includes(needle));
    });
    const s = sort.dir === "asc" ? 1 : -1;
    const num = (l: Lead) => parseFloat((l.figure ?? "").replace(",", "."));
    return list.sort((a, b) => {
      if (sort.key === "name") return s * leadTitle(a).localeCompare(leadTitle(b), staffLocale);
      if (sort.key === "updated") return s * (a.updated_at - b.updated_at);
      if (sort.key === "figure") {
        const x = num(a), y = num(b);
        if (Number.isNaN(x) || Number.isNaN(y)) return Number(Number.isNaN(x)) - Number(Number.isNaN(y)); // unknown last
        return s * (x - y);
      }
      return s * (a.created_at - b.created_at);
    });
  }, [leads, dq, kind, who, late, myName, sort, now]);

  const columns = useMemo(() => {
    const m = new Map<string, Lead[]>(STATUSES.map((s) => [s.id, []]));
    for (const l of filtered) m.get(l.status)?.push(l);
    return m;
  }, [filtered]);

  const viewersOf = useMemo(() => {
    const m = new Map<number, string[]>();
    for (const o of online) if (o.leadId != null && o.name !== myName) m.set(o.leadId, [...(m.get(o.leadId) ?? []), o.name]);
    return m;
  }, [online, myName]);
  const lateCount = useMemo(() => leads.filter((l) => attention(l, now)?.tone === "late").length, [leads, now]);

  const move = useCallback((id: number, status: string) => {
    const l = byId.get(id);
    if (!l || l.status === status) return;
    refocus.current = { id, status };
    setSaid(_("{0} : {1}", leadTitle(l), statusLabel(status)));
    if (phone && status !== "won") toast(_("{0} : {1}", leadTitle(l), statusLabel(status)), { duration: 2500 });
    void update(id, { status });
  }, [byId, update, phone]);

  // The card changes column, so its old button is gone: give the focus back to the card where it is now.
  useEffect(() => {
    const r = refocus.current;
    if (!r || byId.get(r.id)?.status !== r.status) return;
    refocus.current = null;
    window.setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      document.querySelector<HTMLElement>(`[data-lead-card="${r.id}"] > button`)?.focus({ preventScroll: true });
    }, 80);
  }, [byId]);

  const onDragState = useCallback((id: number | null, x?: number, y?: number) => {
    setDragging(id);
    if (id == null) setOverCol(null);
    else if (x != null && y != null) setOverCol(columnUnder(id, x, y));
  }, []);
  const onDropAt = useCallback((id: number, x: number, y: number) => {
    const c = columnUnder(id, x, y);
    if (c) move(id, c);
  }, [move]);

  /* Keyboard on the board: arrows move between cards, Shift + left/right changes the status. */
  const onKeys = (e: React.KeyboardEvent) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-lead-card] > button:first-child");
    if (!btn || !e.key.startsWith("Arrow") || e.ctrlKey || e.metaKey || e.altKey) return;
    const card = btn.parentElement as HTMLElement;
    const col = STATUSES.findIndex((s) => s.id === card.dataset.status);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    e.preventDefault();
    if (e.shiftKey) {
      const to = STATUSES[col + step];
      if (step && to) move(Number(card.dataset.leadCard), to.id);
      return;
    }
    const cards = (c: number) => [...document.querySelectorAll<HTMLElement>(`[data-board] section[data-column="${STATUSES[c].id}"] [data-lead-card]`)];
    const list = cards(col);
    const i = list.indexOf(card);
    let next: HTMLElement | undefined;
    if (step) for (let c = col + step; c >= 0 && c < STATUSES.length && !next; c += step) { const l = cards(c); next = l[Math.min(i, l.length - 1)]; }
    else next = list[i + (e.key === "ArrowDown" ? 1 : -1)];
    next?.querySelector<HTMLElement>(":scope > button")?.focus();
  };

  const setViewPersist = (v: View) => { setView(v); try { localStorage.setItem("site-admin-view", v); } catch {} };
  const hasFilters = !!(q || kind || who || late);
  const clear = () => { setQ(""); setKind(""); setWho(""); setLate(false); };
  const activeFilters = [kind, who, late].filter(Boolean).length;
  const fold = filtersOpen ? "max-md:basis-[calc(50%-4px)] max-md:grow" : "max-md:hidden";
  const sortValue = `${sort.key}-${sort.dir}`;

  return (
    <div className="flex flex-col flex-1" data-board-page>
      <TopBar title={_("Demandes")} count={synced ? leads.length : undefined}
        search={<SearchField value={q} onChange={setQ} onCommit={remember} suggestions={recent} label={_("Rechercher une demande")} placeholder={_("Nom, société, téléphone, ville")} data-board-search />}
        actions={
          <button type="button" className="btn btn-ghost max-md:!px-3" disabled={!filtered.length} onClick={() => exportCsv(filtered)} title={_("Télécharger les demandes affichées (Excel)")}>
            <Download size={16} strokeWidth={1.75} aria-hidden="true" /><span className="max-md:sr-only">{_("Exporter")}</span>
          </button>
        } />

      <div className="px-4 md:px-6 pt-4 pb-10 grid grid-cols-[minmax(0,1fr)] gap-4 content-start" id="leads-panel">
        <div className="flex flex-wrap items-center gap-2" data-board-toolbar>
          <TabBar data-view-tabs className="max-md:flex-1 max-md:*:flex-1" label={_("Affichage")} controls="leads-panel" value={view} onChange={setViewPersist}
            tabs={[{ id: "board", label: <><Columns3 size={15} strokeWidth={1.9} aria-hidden="true" />{_("Tableau")}</> }, { id: "table", label: <><Rows3 size={15} strokeWidth={1.9} aria-hidden="true" />{_("Liste")}</> }]} />
          <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} className="btn btn-ghost md:hidden">
            <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />{_("Filtres")}{activeFilters > 0 && <span className="num tag bg-navy text-white">{activeFilters}</span>}
          </button>
          <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={_("Type de demande")} className={`input !w-auto ${fold}`}>
            <option value="">{_("Tous les types")}</option>
            {Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={who} onChange={(e) => setWho(e.target.value)} aria-label={_("Personne assignée")} className={`input !w-auto ${fold}`}>
            <option value="">{_("Toute l'équipe")}</option>
            <option value="me">{_("Mes demandes")}</option>
            <option value="none">{_("Non assignées")}</option>
            {staff.filter((s) => s !== me?.name).map((s) => <option key={s} value={s}>{shortName(s)}</option>)}
          </select>
          <button type="button" aria-pressed={late} onClick={() => setLate((v) => !v)} title={_("Nouvelles sans réponse depuis 48 h, contactées ou devis sans suite depuis 7 jours")}
            className={`btn ${fold} ${late ? "bg-navy text-white" : "btn-ghost"}`}>{_("À relancer")}{" "}<span className="num">{lateCount}</span></button>
          <select value={sortValue} aria-label={_("Trier")} className={`input !w-auto md:ms-auto ${fold}`}
            onChange={(e) => { const [key, dir] = e.target.value.split("-"); setSort({ key, dir } as Sort); }}>
            {SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            {!SORTS.some(([v]) => v === sortValue) && <option value={sortValue}>{_("Tri de la liste")}</option>}
          </select>
          {hasFilters && (
            <p className="w-full text-[13px] text-ink-2">
              <span role="status">{_("{0} sur {1} demandes", filtered.length, leads.length)}</span>
              <button type="button" onClick={clear} className="link ms-3 min-h-8">{_("Effacer les filtres")}</button>
            </p>
          )}
        </div>

        {!synced ? (conn === "reconnecting" ? (
          <Notice icon={ServerCrash} title={_("Les demandes n'ont pas pu être chargées")} text={_("Le serveur ne répond pas ou le réseau est coupé. Une nouvelle tentative se fait toute seule ; vous pouvez aussi recharger la page.")}>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>{_("Recharger")}</button>
          </Notice>
        ) : <BoardSkeleton />) : leads.length === 0 ? (
          <Notice icon={Inbox} title={_("Aucune demande pour l'instant")} text={_("Les demandes de devis, de rappel, de contact et de SAV envoyées depuis le site arrivent ici en direct, sans recharger la page.")} />
        ) : filtered.length === 0 ? (
          <Notice icon={SearchX} title={_("Aucune demande ne correspond")} text={_("Essayez un autre nom ou un numéro de téléphone, ou retirez un filtre.")}>
            <button type="button" className="btn btn-ghost" onClick={clear}>{_("Effacer les filtres")}</button>
          </Notice>
        ) : view === "table" ? (
          <LeadsTable leads={filtered} flashes={flashes} lastChange={lastChange} viewersOf={viewersOf} onOpen={open} onMove={move} sort={sort} onSort={setSort} now={now} />
        ) : (
          <>
            {phone && (
              <div className="-mx-4 px-4 overflow-x-auto" role="group" aria-label={_("Statut affiché")}>
                <div className="flex gap-2 w-max py-0.5">
                  {STATUSES.map((s) => (
                    <button key={s.id} type="button" aria-pressed={column === s.id} onClick={() => setColumn(s.id)}
                      className={`inline-flex items-center gap-2 min-h-11 px-3 rounded-md text-[14px] font-medium bg-raised ${column === s.id ? "shadow-[inset_0_0_0_2px_var(--navy)]" : "shadow-[inset_0_0_0_1px_var(--line)] text-ink-2"}`}>
                      <StatusIcon status={s.id} size={15} />{s.label}<span className="num font-semibold">{columns.get(s.id)?.length ?? 0}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <LayoutGroup>
              <div onKeyDown={onKeys} className="grid md:grid-cols-[repeat(5,minmax(208px,1fr))] xl:grid-cols-5 gap-2.5 max-xl:overflow-x-auto max-xl:pb-3" data-board>
                {STATUSES.map((s) => {
                  if (phone && s.id !== column) return null;
                  const items = columns.get(s.id) ?? [];
                  const cap = caps[s.id] ?? COLUMN_PAGE;
                  const over = dragging != null && overCol === s.id && byId.get(dragging)?.status !== s.id;
                  return (
                    <section key={s.id} data-column={s.id} aria-label={`${s.label}, ${items.length}`}
                      className={`min-w-0 rounded-lg md:p-2 md:min-h-[420px] transition-colors duration-150 ${over ? "bg-blue-soft shadow-[inset_0_0_0_2px_var(--blue)]" : "md:bg-well"}`}>
                      {!phone && (
                        <h2 className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-[13.5px] font-semibold !font-sans">
                          <StatusIcon status={s.id} /><span>{s.label}</span>
                          <span className="ms-auto num text-ink-2" data-count={s.id}>{items.length}</span>
                        </h2>
                      )}
                      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 content-start">
                        {items.slice(0, cap).map((l) => (
                          <LeadCard key={l.id} lead={l} flash={flashes.get(l.id)} last={lastChange.get(l.id)} viewers={viewersOf.get(l.id) ?? NOBODY} canDrag={canDrag}
                            onOpen={open} onMove={move} onDragState={onDragState} onDropAt={onDropAt} now={now} />
                        ))}
                      </ul>
                      {items.length === 0 && <p className="text-[13px] text-ink-2 px-2 py-6 text-center">{canDrag ? _("Glissez une demande ici") : _("Aucune demande")}</p>}
                      {items.length > cap && (
                        <button type="button" className="btn btn-ghost w-full mt-2" onClick={() => setCaps((c) => ({ ...c, [s.id]: cap + COLUMN_PAGE }))}>{_("{0} de plus", items.length - cap)}</button>
                      )}
                    </section>
                  );
                })}
              </div>
            </LayoutGroup>
            <p id="board-keys" className="max-lg:sr-only text-[12.5px] text-ink-2">{_("Au clavier : flèches pour passer d'une demande à l'autre, Entrée pour ouvrir, Maj + flèche gauche ou droite pour changer le statut.")}</p>
          </>
        )}
      </div>

      <LeadDrawer id={openId} onClose={() => open(null)} staff={staff} now={now} />
      <span className="sr-only" aria-live="polite">{said}</span>
    </div>
  );
}

/** Excel-friendly CSV (French separator, UTF-8 mark). Text that looks like a formula is neutralised. */
function exportCsv(leads: Lead[]) {
  const cell = (v: string | number | null) => {
    let s = v == null ? "" : String(v);
    if (/^\+[()\d\s.-]{7,20}$/.test(s) || /^0[\d\s.-]{7,20}$/.test(s)) return `"=""${s}"""`;   // phone: keep the + and the zeros
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const day = (t: number) => new Date(t).toLocaleString(staffLocale, { dateStyle: "short", timeStyle: "short" });
  const head = [_("N°"), _("Reçue"), _("Type"), _("Statut"), _("Nom"), _("Société"), _("Téléphone"), _("E-mail"), _("Ville"), _("Secteur"), FIGURE ? `${say(FIGURE.label)} (${say(FIGURE.unit)})` : _("Quantité"), _("Usage"), _("Délai"), _("Modèle"), _("Langue"), _("Assignée à"), _("Message"), _("Notes")];
  const rows = leads.map((l) => [l.id, day(l.created_at), KIND_LABEL[l.kind] ?? l.kind, statusLabel(l.status), l.name, l.company, l.phone, l.email, l.city, sectorLabel(l.sector), l.figure, usageLabel(l.usage), deadlineLabel(l.deadline), l.product_slug, localeLabel(l.locale), l.assignee, l.message, l.notes]);
  const csv = "\ufeff" + [head, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${slugify(brand.name)}-${new Date().toLocaleDateString("sv-SE")}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function BoardSkeleton() {
  return (
    <div className="grid md:grid-cols-5 gap-2.5" role="status" aria-label={_("Chargement des demandes")} data-board-skeleton>
      {STATUSES.map((s, i) => (
        <div key={s.id} className={`rounded-lg bg-well p-2 ${i ? "max-md:hidden" : ""}`}>
          <div className="adm-skel h-4 w-24 m-1.5 mb-3 !bg-line" />
          <div className="grid gap-2">
            {Array.from({ length: 3 - (i % 2) }).map((_, j) => (
              <div key={j} className="card p-3 grid gap-2"><div className="adm-skel h-3 w-1/3" /><div className="adm-skel h-4 w-4/5" /><div className="adm-skel h-3 w-1/2" /><div className="adm-skel h-5 w-2/3 mt-2" /></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
