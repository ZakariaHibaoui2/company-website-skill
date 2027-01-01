"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Clock, X } from "lucide-react";
import type { Dict } from "@/i18n";
import { useSearch, group, readRecent, pushRecent, clearRecent, type StaticEntry } from "./use-search";
import { cn } from "@/lib/utils";

/** Full search page: debounced, grouped results, arrow-key navigation, recent searches (recognition over recall). */
export function SearchPage({ locale, t, pages, initial }: { locale: string; t: Dict["pages"]["search"]; pages: StaticEntry[]; initial: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const { hits, loading, error } = useSearch(q, locale, pages);
  const groups = group(hits);
  const flat = groups.flatMap(([, l]) => l);

  useEffect(() => { setRecent(readRecent()); input.current?.focus(); }, []);
  useEffect(() => { setActive(-1); const u = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : location.pathname; window.history.replaceState(null, "", u); }, [q]);

  const open = (href: string) => { pushRecent(q); router.push(href); };

  return (
    <div className="container-x pb-16 md:pb-24" data-search>
      <form role="search" onSubmit={(e) => { e.preventDefault(); if (flat[Math.max(0, active)]) open(flat[Math.max(0, active)].href); else pushRecent(q); }}
        className="relative max-w-[760px]">
        <label htmlFor="q" className="sr-only">{t.title}</label>
        <Search className="absolute start-4 top-1/2 -translate-y-1/2 size-6 text-ink-3" strokeWidth={1.75} aria-hidden />
        <input ref={input} id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.placeholder} autoComplete="off"
          aria-controls="results" aria-activedescendant={active >= 0 ? `r-${active}` : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
          }}
          className="input !min-h-16 !ps-14 !text-[21px]" />
        {/* loading: a thin progress line under the field, no layout shift */}
        <span aria-hidden className={cn("absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-ink origin-left rtl:origin-right transition-[transform,opacity] duration-300", loading ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0")} />
      </form>
      <p className="mt-2 text-[14px] text-ink-3">{t.hint}</p>

      <div id="results" className="mt-10 min-h-[40vh]" aria-live="polite">
        {q.trim().length < 2 ? (
          recent.length > 0 && (
            <div>
              <div className="flex items-center gap-4">
                <h2 className="text-[17px] font-semibold text-ink-2">{t.recent}</h2>
                <button type="button" onClick={() => { clearRecent(); setRecent([]); }} className="min-h-11 text-[14px] text-ink-3 hover:text-ink">{t.clearRecent}</button>
              </div>
              <ul className="mt-2 flex flex-wrap gap-2">
                {recent.map((r) => (
                  <li key={r}><button type="button" onClick={() => setQ(r)} className="inline-flex items-center gap-2 min-h-11 px-4 rounded-[var(--radius-md)] bg-surface hover:bg-line/60 text-[17px]"><Clock className="size-4 text-ink-3" strokeWidth={1.75} aria-hidden />{r}</button></li>
                ))}
              </ul>
            </div>
          )
        ) : !loading && flat.length === 0 ? (
          <div className="max-w-[560px] pop-in">
            <p className="font-display font-[700] text-[28px] leading-tight">{t.none.replace("{q}", q)}</p>
            <p className="mt-3 text-ink-2">{error ? t.error : t.noneLead}</p>
            <button type="button" onClick={() => setQ("")} className="mt-5 btn btn-ghost"><X className="size-4" strokeWidth={1.75} aria-hidden />{t.clearRecent}</button>
          </div>
        ) : (
          <div className={cn("grid gap-12 transition-opacity duration-150", loading && "opacity-60")}>
            {groups.map(([type, list]) => (
              <section key={type}>
                <h2 className="text-[17px] font-semibold text-ink-2 mb-2">{(t.types as Record<string, string>)[type] ?? type}</h2>
                <ul className="grid gap-1">
                  {list.map((h) => {
                    const i = flat.indexOf(h);
                    return (
                      <li key={h.href} id={`r-${i}`} >
                        <Link href={h.href} onClick={() => pushRecent(q)} className={cn("block py-4 px-2 -mx-2 rounded-[var(--radius-sm)]", i === active && "bg-surface")}>
                          <span className="block font-semibold text-[17px]">{h.title}</span>
                          {h.snippet && <span className="block mt-1 text-[17px] text-ink-2 line-clamp-2">{h.snippet}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
