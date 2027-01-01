"use client";
import "./pages.css";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Plus, SlidersHorizontal, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n";
import type { Filter } from "@/lib/content/data";
import { ProductCard, type CardProduct } from "./product-card";
import { EmptyState } from "./empty-state";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

type Selection = Record<string, string[]>;
const read = (keys: string[], q: URLSearchParams): Selection => Object.fromEntries(keys.map((f) => [f, q.get(f)?.split(",").filter(Boolean) ?? []]));

export const COMPARE_KEY = "site-compare";

export function Catalogue({ products, filters, locale, t, details, common, comparable }: { products: CardProduct[]; filters: Filter[]; locale: Locale; t: Dict["pages"]["products"]; details: string; common: Dict["pages"]["common"]; comparable: boolean }) {
  const sp = useSearchParams();
  const keys = useMemo(() => filters.map((f) => f.key), [filters]);
  const [pending, start] = useTransition();
  const [sel, setSel] = useState<Selection>(() => read(keys, sp));
  const [compare, setCompare] = useState<string[]>([]);
  const [warn, setWarn] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => { try { setCompare(JSON.parse(sessionStorage.getItem(COMPARE_KEY) ?? "[]")); } catch {} }, []);
  useEffect(() => { sessionStorage.setItem(COMPARE_KEY, JSON.stringify(compare)); }, [compare]);

  // keep filters in the URL (shareable) without a server round trip
  useEffect(() => {
    const q = new URLSearchParams();
    for (const f of keys) if (sel[f].length) q.set(f, sel[f].join(","));
    const s = q.toString();
    window.history.replaceState(null, "", s ? `?${s}` : location.pathname);
  }, [sel, keys]);

  // the header menu links here with other filters while this page is already open
  const query = sp.toString();
  useEffect(() => {
    const next = read(keys, new URLSearchParams(query));
    setSel((cur) => (keys.every((f) => cur[f].join() === next[f].join()) ? cur : next));
  }, [query, keys]);

  const matches = (p: CardProduct, skip?: string) => keys.every((f) => f === skip || !sel[f].length || sel[f].includes(p.values[f]));
  const results = products.filter((p) => matches(p));
  const count = (f: string, v: string) => products.filter((p) => matches(p, f) && p.values[f] === v).length;
  const reset = () => start(() => setSel(read(keys, new URLSearchParams())));
  const active = keys.reduce((n, f) => n + sel[f].length, 0);

  const toggleCompare = (slug: string) => {
    setCompare((c) => {
      if (c.includes(slug)) return c.filter((x) => x !== slug);
      if (c.length >= 3) { setWarn(true); setTimeout(() => setWarn(false), 2200); return c; }
      return [...c, slug];
    });
  };

  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const pick = (f: string, v: string) => start(() => setSel((x) => ({ ...x, [f]: v ? [v] : [] })));
  const [family, ...selects] = filters;

  return (
    <>
      <div className="container-x pt-10 pb-4" data-filters>
        {/* families as a centred row of outlined tabs */}
        <nav aria-label={t.lineup} data-lineup className="flex flex-wrap justify-center gap-2.5">
          {[{ value: "", label: t.all }, ...family.options].map((o) => {
            const on = o.value ? sel.family.includes(o.value) : !sel.family.length;
            return (
              <button key={o.value || "all"} type="button" aria-pressed={on} onClick={() => pick("family", o.value)}
                className={cn("min-h-[52px] border bg-white px-5 font-display text-[15px] font-[700] transition-colors duration-200", on ? "border-blue text-blue" : "border-line text-ink-2 hover:border-ink-3 hover:text-ink")}>{o.label}</button>
            );
          })}
        </nav>

        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="m-filters" className="btn btn-ghost mt-6 w-full lg:hidden">
          <SlidersHorizontal className="size-[18px]" strokeWidth={1.75} aria-hidden />{t.filters}{active > 0 && <span className="num">({active})</span>}
        </button>
        <div id="m-filters" className={cn("mt-7 grid-cols-2 items-end gap-3.5 lg:flex", open ? "grid" : "hidden")}>
          {selects.map(({ key: f, label, options }) => {
            if (options.length < 2) return null;
            return (
              <label key={f} className="grid flex-1 gap-1.5 text-[14px] font-[600]">
                {label}
                <select value={sel[f][0] ?? ""} onChange={(e) => pick(f, e.target.value)} className="h-[42px] w-full min-w-0 rounded-[3px] border border-[#c9c9c9] bg-white px-3 text-[15px] font-[400] text-ink">
                  <option value="">{t.all}</option>
                  {options.map((o) => { const n = count(f, o.value); return <option key={o.value} value={o.value} disabled={!n}>{o.label} ({n})</option>; })}
                </select>
              </label>
            );
          })}
          <button type="button" onClick={reset} disabled={!active} className="btn btn-primary min-h-[42px] text-[14px] disabled:opacity-40">{t.reset}</button>
        </div>
        <h2 id="results-h" className="num mt-7 font-display text-[16px] font-[700]" aria-live="polite">{results.length === 1 ? t.result1 : t.results.replace("{n}", String(results.length))}</h2>
      </div>

      <section aria-labelledby="results-h" className="container-x pt-4 pb-6">
        <div className="result-swap" data-pending={pending} data-results>
          {results.length ? (
            <Reveal kind="rise" as="ul" className="grid grid-cols-1 gap-[22px] min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((p, i) => {
                const on = compare.includes(p.slug);
                return (
                  <li key={p.slug}>
                    <ProductCard p={p} href={`/${locale}/products/${p.slug}`} details={details} priority={i < 4}
                      action={comparable &&
                        <button type="button" onClick={() => toggleCompare(p.slug)} aria-pressed={on}
                          className={cn("inline-flex min-h-11 items-center gap-2 text-[13px] transition-colors", on ? "font-[600] text-blue" : "text-ink-2 hover:text-ink")}>
                          <span className={cn("grid size-[18px] place-items-center rounded-[2px] ring-1 transition-colors duration-150", on ? "bg-blue ring-blue" : "ring-ink-3")}>
                            {on ? <Check className="size-3 text-white" strokeWidth={3} aria-hidden /> : <Plus className="size-3" strokeWidth={2} aria-hidden />}
                          </span>
                          {on ? t.comparing : t.compare}
                        </button>
                      } />
                  </li>
                );
              })}
            </Reveal>
          ) : (
            <div data-empty>
              <EmptyState title={t.empty} lead={t.emptyLead}>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={reset} className="btn btn-ghost">{t.reset}</button>
                  <Link href={`/${locale}/quote`} className="btn btn-primary">{common.quote}</Link>
                </div>
              </EmptyState>
            </div>
          )}
        </div>
      </section>

      {/* compare tray */}
      {comparable && compare.length > 0 && <div aria-live="polite" className="pop-in fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)]" data-compare-tray>
        <div className="container-x pb-4">
          <div className="me-16 flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] bg-ink text-bg p-3 ps-5 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)]">
            <ul className="flex flex-wrap gap-2 flex-1">
              {compare.map((s) => (
                <li key={s} className="pop-in inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-bg/10 ps-3 text-[14px] font-semibold num" dir="ltr">
                  {bySlug.get(s)?.name ?? s}
                  <button type="button" onClick={() => toggleCompare(s)} className="size-9 grid place-items-center opacity-70 hover:opacity-100" aria-label={t.remove.replace("{name}", bySlug.get(s)?.name ?? s)}>
                    <X className="size-4" strokeWidth={1.75} aria-hidden />
                  </button>
                </li>
              ))}
              <li className="text-[14px] opacity-70 self-center">{warn ? t.compareMax : compare.length < 2 ? t.compareHint : ""}</li>
            </ul>
            <button type="button" onClick={() => setCompare([])} className="min-h-11 px-3 text-[14px] opacity-80 hover:opacity-100">{t.clear}</button>
            {compare.length >= 2 ? (
              <Link href={`/${locale}/products/compare?m=${compare.join(",")}`} className="btn btn-primary">{t.compareGo.replace("{n}", String(compare.length))}</Link>
            ) : (
              <span className="btn bg-bg/10 opacity-60 cursor-not-allowed" aria-disabled>{t.compareGo.replace("{n}", String(compare.length))}</span>
            )}
          </div>
        </div>
      </div>}
    </>
  );
}

