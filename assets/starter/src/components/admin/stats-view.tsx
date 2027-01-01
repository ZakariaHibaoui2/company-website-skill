"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TopBar } from "./topbar";
import { KIND_LABEL, STATUSES } from "./types";
import { StatusIcon } from "./status";
import { _, staffLocale } from "@/site/text/staff";

export type StatsData = {
  period: number;
  days: { day: string; n: number }[];
  measuredSince: number | null;
  /** null: nothing was recorded during the previous period */
  prevViews: number | null;
  prevContacts: number | null;
  prevLeads: number | null;
  conv: { kind: string; detail: string; n: number }[];
  leads: { kind: string; n: number }[];
  statuses: { status: string; n: number }[];
  pages: { path: string; n: number }[];
};

const CONV: [string, string][] = [["form_submit", _("Formulaires envoyés")], ["call", _("Clics « Appeler »")], ["whatsapp", _("Clics WhatsApp")], ["download", _("Fiches PDF téléchargées")]];
const PERIODS = [7, 30, 90];
const nf = (n: number) => n.toLocaleString(staffLocale);
const show = (n: number | null) => (n == null ? null : nf(n));
const sum = (a: { n: number }[]) => a.reduce((x, y) => x + y.n, 0);

export function StatsView({ data }: { data: StatsData }) {
  const { period } = data;
  const views = sum(data.days);
  const conv = CONV.map(([kind, label]) => ({ kind, label, n: sum(data.conv.filter((c) => c.kind === kind)) }));
  const contacts = sum(conv.filter((c) => c.kind !== "download"));
  const leads = sum(data.leads);
  const downloads = data.conv.filter((c) => c.kind === "download").sort((a, b) => b.n - a.n).slice(0, 6);
  return (
    <div data-stats>
      <TopBar title={_("Statistiques")} search={
        <nav aria-label={_("Période")} className="flex md:w-fit md:ms-auto *:flex-1 rounded-md shadow-[inset_0_0_0_1px_var(--line)] p-[3px]">
          {PERIODS.map((p) => (
            <Link key={p} href={p === 30 ? "/admin/stats" : `/admin/stats?days=${p}`} aria-current={p === period ? "page" : undefined} scroll={false}
              className={`grid place-items-center px-3 min-h-[34px] max-md:min-h-[42px] rounded-[2px] text-[13.5px] font-medium whitespace-nowrap ${p === period ? "bg-navy text-white" : "text-ink-2 hover:bg-surface hover:text-ink"}`}>{_("{0} jours", p)}</Link>
          ))}
        </nav>
      } />
      <div className="px-4 md:px-6 pt-4 pb-12 grid grid-cols-[minmax(0,1fr)] gap-5 max-w-[1240px]">
        <section className="card grid grid-cols-2 lg:grid-cols-4" aria-label={_("Chiffres de la période")}>
          <Figure label={_("Demandes reçues")} value={nf(leads)} prev={show(data.prevLeads)} period={period} />
          <Figure label={_("Pages vues")} value={nf(views)} prev={show(data.prevViews)} period={period} />
          <Figure label={_("Contacts depuis le site")} value={nf(contacts)} prev={show(data.prevContacts)} period={period} hint={_("Formulaires, appels et WhatsApp")} />
          <Figure label={_("Contacts pour 100 pages vues")} value={views ? (contacts / views * 100).toLocaleString(staffLocale, { maximumFractionDigits: 1 }) : "–"}
            prev={data.prevViews ? ((data.prevContacts ?? 0) / data.prevViews * 100).toLocaleString(staffLocale, { maximumFractionDigits: 1 }) : null} period={period} />
        </section>

        <section className="card p-4 md:p-5" aria-labelledby="views-h">
          <h2 id="views-h" className="text-[16px]">{_("Pages vues par jour")}</h2>
          <p className="text-[13px] text-ink-2 mt-0.5 mb-4">{_("Seuls les visiteurs qui acceptent les cookies sont comptés : le trafic réel est plus élevé.")}{data.measuredSince && _(" Mesure commencée le {0}.", new Date(data.measuredSince).toLocaleDateString(staffLocale, { day: "numeric", month: "long" }))}</p>
          {views === 0 ? <p className="bg-bg rounded-md text-ink-2 text-center px-6 py-14">{_("Aucune visite enregistrée sur cette période.")}</p> : <LineChart days={data.days} />}
        </section>

        <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 gap-5 items-start">
          <Panel title={_("Demandes reçues, par statut actuel")}>
            <Bars rows={STATUSES.map((s) => ({ key: s.id, label: s.label, icon: <StatusIcon status={s.id} size={15} />, n: data.statuses.find((x) => x.status === s.id)?.n ?? 0 }))} />
          </Panel>
          <Panel title={_("Demandes reçues, par type")}>
            <Bars rows={data.leads.map((l) => ({ key: l.kind, label: KIND_LABEL[l.kind] ?? l.kind, n: l.n }))} empty={_("Aucune demande sur la période. Les exemples de démonstration ne sont pas comptés.")} />
          </Panel>
          <Panel title={_("Actions sur le site")}>
            <Bars rows={conv.map((c) => ({ key: c.kind, label: c.label, n: c.n }))} />
            {downloads.length > 0 && <><h3 className="text-[14px] mt-5 mb-2.5">{_("Fiches les plus téléchargées")}</h3><Bars rows={downloads.map((d) => ({ key: d.detail, label: d.detail || "PDF", n: d.n }))} /></>}
          </Panel>
          <Panel title={_("Pages les plus vues")}>
            <Bars rows={data.pages.map((p) => ({ key: p.path, label: p.path || "/", n: p.n }))} empty={_("Pas encore de visites.")} />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card p-4 md:p-5" aria-label={title}><h2 className="text-[16px] mb-3.5">{title}</h2>{children}</section>;
}

function Figure({ label, value, prev, period, hint }: { label: string; value: string; prev: string | null; period: number; hint?: string }) {
  return (
    <div className="px-4 md:px-5 py-4 max-lg:odd:border-e lg:border-e lg:last:border-e-0 max-lg:[&:nth-child(-n+2)]:border-b" title={hint}>
      <p className="text-[13px] text-ink-2">{label}</p>
      <p className="num text-[26px] font-semibold leading-tight mt-1">{value}</p>
      <p className="num text-[12.5px] text-ink-2 mt-0.5">{prev == null ? _("Pas de période précédente") : _("{0} les {1} jours d'avant", prev, period)}</p>
    </div>
  );
}

/* Horizontal bars, one hue, always from zero, the value written next to each bar. */
function Bars({ rows, empty = _("Aucune donnée.") }: { rows: { key: string; label: string; icon?: React.ReactNode; n: number }[]; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="text-ink-2">{empty}</p>;
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[minmax(0,42%)_minmax(0,1fr)] items-center gap-3 min-h-7 text-[13.5px]">
          <span className="flex items-center gap-2 min-w-0" title={r.label}>{r.icon}<span className="truncate">{r.label}</span></span>
          <span className="flex items-center gap-2 min-w-0">
            {r.n > 0 && <span className="h-[14px] rounded-e-[4px] bg-blue shrink" style={{ width: `${(r.n / max) * 85}%`, minWidth: 3 }} aria-hidden="true" />}
            <span className="num font-semibold">{nf(r.n)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

const dayLabel = (d: string, long = false) => new Date(`${d}T12:00:00`).toLocaleDateString(staffLocale, long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" });

/** Round axis: 4 or 5 whole-number steps from zero. */
function ticks(max: number) {
  const raw = Math.max(1, max / 4), p = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * p).find((x) => x >= raw)!);
  return Array.from({ length: Math.ceil(Math.max(1, max) / step) + 1 }, (_, i) => i * step);
}

/* One series. Drawn at the real pixel width, so the text keeps its size on phones. Pointer or arrow keys read each day. */
function LineChart({ days }: { days: { day: string; n: number }[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [hi, setHi] = useState<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const H = 230, last = days.length - 1;
  const ys = ticks(Math.max(...days.map((d) => d.n)));
  const top = ys[ys.length - 1];
  const P = { t: 12, r: 14, b: 26, l: 12 + String(nf(top)).length * 8 };
  const x = (i: number) => P.l + (i / Math.max(1, last)) * (W - P.l - P.r);
  const y = (n: number) => P.t + (1 - n / top) * (H - P.t - P.b);
  const path = days.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.n).toFixed(1)}`).join("");
  const every = Math.max(1, Math.ceil(days.length / Math.max(2, Math.floor((W - P.l) / 84))));
  const at = (e: React.PointerEvent) => {
    const px = e.clientX - box.current!.getBoundingClientRect().left;
    setHi(Math.max(0, Math.min(last, Math.round(((px - P.l) / (W - P.l - P.r)) * last))));
  };
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (e.key === "Escape") setHi(null);
    if (!d) return;
    e.preventDefault();
    setHi((h) => Math.max(0, Math.min(last, (h ?? (d > 0 ? -1 : days.length)) + d)));
  };
  const peak = days.reduce((a, d, i) => (d.n > days[a].n ? i : a), 0);
  return (
    <>
      <div ref={box} className="relative touch-pan-y rounded-sm" style={{ height: H }} tabIndex={0} role="group" onKeyDown={key} onBlur={() => setHi(null)} onPointerMove={at} onPointerLeave={() => setHi(null)}
        aria-label={_("Pages vues par jour, {0} jours. Maximum {1}, le {2}. Flèches gauche et droite pour lire chaque jour.", days.length, days[peak].n, dayLabel(days[peak].day, true))}>
        {W > 0 && (
          <svg width={W} height={H} className="block" aria-hidden="true">
            {ys.map((v) => (
              <g key={v}>
                <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke={v ? "var(--line)" : "var(--control)"} />
                <text x={P.l - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--ink-2)" className="num">{nf(v)}</text>
              </g>
            ))}
            {days.map((d, i) => (last - i) % every === 0 && x(i) - 20 > 0 && (
              <text key={d.day} x={Math.min(x(i), W - 22)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--ink-2)">{dayLabel(d.day)}</text>
            ))}
            <path d={`${path}L${x(last)},${y(0)}L${x(0)},${y(0)}Z`} fill="var(--blue)" opacity=".08" />
            <path d={path} fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {hi != null && <><line x1={x(hi)} x2={x(hi)} y1={P.t} y2={y(0)} stroke="var(--ink-3)" /><circle cx={x(hi)} cy={y(days[hi].n)} r="5" fill="var(--blue)" stroke="#fff" strokeWidth="2" /></>}
          </svg>
        )}
        {hi != null && (
          <div role="status" className="num pointer-events-none absolute top-0 rounded-sm bg-navy text-white px-2.5 py-1.5 text-[12.5px] whitespace-nowrap"
            style={x(hi) > W / 2 ? { right: W - x(hi) + 10 } : { left: x(hi) + 10 }}>
            {_("Pages vues : {0}, {1}", nf(days[hi].n), dayLabel(days[hi].day, true))}
          </div>
        )}
      </div>
      <details className="mt-3 text-[13px]">
        <summary className="link w-fit py-1">{_("Voir les chiffres en tableau")}</summary>
        <div className="max-h-64 overflow-y-auto mt-2 border rounded-sm">
          <table className="w-full"><thead><tr className="text-start text-ink-2 border-b"><th scope="col" className="text-start font-medium px-3 py-1.5">{_("Jour")}</th><th scope="col" className="text-end font-medium px-3">{_("Pages vues")}</th></tr></thead>
            <tbody>{[...days].reverse().map((d) => <tr key={d.day} className="border-b last:border-0"><td className="px-3 py-1.5">{dayLabel(d.day, true)}</td><td className="px-3 text-end">{nf(d.n)}</td></tr>)}</tbody></table>
        </div>
      </details>
    </>
  );
}
