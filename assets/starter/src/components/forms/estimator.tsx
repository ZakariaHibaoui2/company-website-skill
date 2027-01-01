"use client";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import NumberFlow from "@number-flow/react";
import type { Dict } from "@/i18n";

/** Words already in the language of the page (built by quoteNeed in src/lib/content/quote.ts). */
export type EstimatorProps = { items: { key: string; label: string; value: number }[]; margin: number; sizes: number[]; note: string; unit: string };

/** Sum of the chosen items, with the margin, rounded up to the next standard size. */
export function estimate(e: Pick<EstimatorProps, "items" | "margin" | "sizes">, q: Record<string, number>) {
  const sum = e.items.reduce((n, i) => n + i.value * (q[i.key] ?? 0), 0) * e.margin;
  return sum ? (e.sizes.find((s) => s >= sum) ?? Math.ceil(sum / 100) * 100) : 0;
}

/** For visitors who do not know the key figure: they add what they have, the page suggests a size. */
export function EstimatorBox({ e, t, onUse }: { e: EstimatorProps; t: Dict["forms"]["calc"]; onUse: (n: number) => void }) {
  const [q, setQ] = useState<Record<string, number>>({});
  const total = estimate(e, q);
  const set = (k: string, d: number) => setQ((s) => ({ ...s, [k]: Math.max(0, (s[k] ?? 0) + d) }));
  const step = "size-11 grid place-items-center rounded-[var(--radius-sm)] bg-bg disabled:opacity-40 active:scale-[0.94] transition-transform";
  return (
    <div className="rounded-[var(--radius-lg)] bg-surface p-5 md:p-6" data-estimator>
      <p className="font-semibold">{t.title}</p>
      <p className="mt-1 text-[14px] text-ink-2">{t.lead}</p>
      <ul className="mt-4 grid gap-1 sm:grid-cols-2 sm:gap-x-6">
        {e.items.map((i) => (
          <li key={i.key} className="flex min-h-12 items-center gap-3">
            <span className="flex-1 text-[17px]">{i.label}</span>
            <button type="button" onClick={() => set(i.key, -1)} disabled={!q[i.key]} className={step} aria-label={`${t.remove} ${i.label}`}><Minus className="size-4" strokeWidth={1.75} aria-hidden /></button>
            <span className="num w-6 text-center font-semibold" aria-live="polite">{q[i.key] ?? 0}</span>
            <button type="button" onClick={() => set(i.key, 1)} className={step} aria-label={`${t.add} ${i.label}`}><Plus className="size-4" strokeWidth={1.75} aria-hidden /></button>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-[var(--radius-md)] bg-bg p-4">
        <div>
          <p className="text-[14px] text-ink-2">{t.total}</p>
          <p className="num font-display text-[40px] font-[700] leading-none">
            <span className="sr-only">{total}</span><NumberFlow aria-hidden="true" value={total} /> <span className="text-[17px] text-ink-2">{e.unit}</span>
          </p>
        </div>
        <button type="button" disabled={!total} onClick={() => onUse(total)} className="btn btn-ghost">{t.use.replace("{n}", String(total))}</button>
      </div>
      <p className="mt-3 text-[14px] text-ink-3">{e.note}</p>
    </div>
  );
}
