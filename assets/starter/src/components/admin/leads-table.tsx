"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Clock } from "lucide-react";
import type { Flash, LastChange, Lead } from "./types";
import { KIND_LABEL, STATUSES, age, attention, fullDate, figureLabel, leadNeed, leadTitle, shortName, statusLabel } from "./types";
import { Avatar } from "./avatars";
import { AttentionTag, StatusIcon } from "./status";
import { useMedia } from "./use-media";
import { brand } from "@/site/brand";
import { FIGURE } from "@/site/business";
import { t } from "@/i18n/config";
import { _ } from "@/site/text/staff";

export type SortKey = "created" | "updated" | "name" | "figure";
export type Sort = { key: SortKey; dir: "asc" | "desc" };
type Props = {
  leads: Lead[];
  flashes: Map<number, Flash>;
  lastChange: Map<number, LastChange>;
  viewersOf: Map<number, string[]>;
  onOpen: (id: number) => void;
  onMove: (id: number, status: string) => void;
  sort: Sort;
  onSort: (s: Sort) => void;
  now: number;
};
const PAGE = 100;

function Head({ k, children, first = "desc", sort, onSort }: { k: SortKey; children: string; first?: "asc" | "desc"; sort: Sort; onSort: (s: Sort) => void }) {
  const on = sort.key === k;
  const Icon = sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className="px-3 first:ps-4 text-start font-medium whitespace-nowrap">
      <button type="button" onClick={() => onSort({ key: k, dir: on ? (sort.dir === "asc" ? "desc" : "asc") : first })} className={`inline-flex items-center gap-1 min-h-10 hover:text-ink ${on ? "text-ink font-semibold" : ""}`}>
        {children}<Icon size={13} strokeWidth={2} className={on ? "" : "opacity-0"} aria-hidden="true" />
      </button>
    </th>
  );
}
const None = () => <span className="text-ink-3"><span aria-hidden="true">–</span><span className="sr-only">{_("non renseigné")}</span></span>;

export function LeadsTable({ leads, flashes, lastChange, viewersOf, onOpen, onMove, sort, onSort, now }: Props) {
  const phone = useMedia("(max-width: 767px)");
  const [cap, setCap] = useState(PAGE);
  const rows = leads.slice(0, cap);
  const more = leads.length > cap && (
    <div className="p-3 text-center"><button type="button" className="btn btn-ghost" onClick={() => setCap((c) => c + PAGE)}>{_("Afficher {0} demandes de plus", Math.min(PAGE, leads.length - cap))}</button></div>
  );

  if (phone) return (
    <div className="card" data-leads-table>
      <ul className="divide-y">
        {rows.map((l) => {
          const f = flashes.get(l.id);
          const att = attention(l, now);
          return (
            <li key={`${l.id}-${f?.ts ?? 0}`} className={f ? "adm-flash-row" : ""} data-lead-row={l.id}>
              <button type="button" onClick={() => onOpen(l.id)} className="w-full flex items-center gap-3 px-4 py-3 text-start min-h-16">
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2"><span className="font-semibold text-[15px] truncate">{leadTitle(l)}</span><span className="num ms-auto text-[12.5px] text-ink-2 whitespace-nowrap" suppressHydrationWarning>{age(l.created_at, now)}</span></span>
                  <span className="block truncate text-[13px] text-ink-2">{[KIND_LABEL[l.kind] ?? l.kind, figureLabel(l.figure), l.company, l.city].filter(Boolean).join(", ")}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px]"><span className="inline-flex items-center gap-1.5"><StatusIcon status={l.status} size={14} />{statusLabel(l.status)}</span>{att && <AttentionTag a={att} />}</span>
                </span>
                <ChevronRight size={17} strokeWidth={1.75} className="text-ink-3 shrink-0" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {more}
    </div>
  );

  const plain = "px-3 text-start font-medium whitespace-nowrap";
  const head = { sort, onSort };
  return (
    <div className="card overflow-x-auto" data-leads-table>
      <table className="w-full text-[13.5px]">
        <thead>
          <tr className="text-ink-2 text-[13px] border-b">
            <Head k="name" first="asc" {...head}>{_("Client")}</Head>
            <th scope="col" className={plain}>{_("Type")}</th>
            {FIGURE && <Head k="figure" {...head}>{t(FIGURE.label, brand.staffLanguage)}</Head>}
            <th scope="col" className={`${plain} max-xl:hidden`}>{_("Besoin")}</th>
            <th scope="col" className={plain}>{_("Ville")}</th>
            <th scope="col" className={plain}>{_("Statut")}</th>
            <th scope="col" className={plain}>{_("Assignée à")}</th>
            <Head k="created" {...head}>{_("Reçue")}</Head>
            <Head k="updated" {...head}>{_("Modifiée")}</Head>
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => {
            const f = flashes.get(l.id);
            const viewers = viewersOf.get(l.id) ?? [];
            const last = lastChange.get(l.id);
            const att = attention(l, now);
            const title = leadTitle(l);
            return (
              <tr key={`${l.id}-${f?.ts ?? 0}`} data-lead-row={l.id}
                onClick={(e) => { if (!(e.target as HTMLElement).closest("button,select,a,label") && !window.getSelection()?.toString()) onOpen(l.id); }}
                className={`border-b last:border-0 hover:bg-bg cursor-pointer ${f ? "adm-flash-row" : ""}`}>
                <td className="ps-4 pe-3 py-2 min-w-[170px] max-w-[230px]">
                  <button type="button" onClick={() => onOpen(l.id)} className="block max-w-full truncate text-start font-semibold text-[14px] hover:underline underline-offset-4">{title}</button>
                  <span className="block truncate text-[12.5px] text-ink-2">{viewers.length ? _("{0} consulte", viewers.map(shortName).join(", ")) : l.name ? l.company ?? l.phone ?? l.email : null}</span>
                </td>
                <td className="px-3 whitespace-nowrap">{KIND_LABEL[l.kind] ?? l.kind}</td>
                {FIGURE && <td className="px-3 whitespace-nowrap font-semibold">{figureLabel(l.figure) ?? <None />}</td>}
                <td className="px-3 max-w-[150px] truncate text-ink-2 max-xl:hidden" title={leadNeed(l) ?? undefined}>{leadNeed(l) ?? <None />}</td>
                <td className="px-3 max-w-[120px] truncate">{l.city ?? <None />}</td>
                <td className="px-3">
                  <span className="relative inline-flex items-center">
                    <span className="absolute start-2 pointer-events-none"><StatusIcon status={l.status} size={15} /></span>
                    <select value={l.status} onChange={(e) => onMove(l.id, e.target.value)} aria-label={_("Statut de {0}", title)} data-status-select={l.id}
                      className="select min-h-9 rounded-md ps-8 bg-transparent font-medium shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--control)]">
                      {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.one}</option>)}
                    </select>
                  </span>
                </td>
                <td className="px-3 whitespace-nowrap">{l.assignee ? <span className="inline-flex items-center gap-2"><Avatar name={l.assignee} size={22} />{shortName(l.assignee)}</span> : <None />}</td>
                <td className="px-3 whitespace-nowrap" title={fullDate(l.created_at)} suppressHydrationWarning>
                  {att?.tone === "late"
                    ? <span className="tag bg-warn-soft text-warn" title={att.label}><Clock size={12} strokeWidth={2.25} aria-hidden="true" />{age(l.created_at, now)}<span className="sr-only">, {att.label}</span></span>
                    : att ? <AttentionTag a={att} /> : age(l.created_at, now)}
                </td>
                <td className="px-3 whitespace-nowrap text-ink-2" title={last ? fullDate(last.ts) : undefined} suppressHydrationWarning>{last ? `${shortName(last.actor)}, ${age(last.ts, now)}` : <None />}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {more}
    </div>
  );
}
