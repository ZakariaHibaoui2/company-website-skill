"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Search, Clock, Loader2, ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n";
import { useSearch, group, readRecent, pushRecent, type StaticEntry } from "./use-search";

/**
 * Header search: a button (and Ctrl/Cmd K) that opens a cmdk command palette.
 * The words and the list of fixed pages come from the header, so only one language is downloaded.
 * Opens instantly (frequent UI, no animation); keyboard: arrows, Enter, Esc.
 */
export function SearchTrigger({ locale, t, pages, className }: { locale: Locale; t: Dict["pages"]["search"]; pages: StaticEntry[]; className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const { hits, loading, error } = useSearch(q, locale, pages);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { if (open) setRecent(readRecent()); }, [open]);

  const go = (href: string) => { pushRecent(q); setOpen(false); setQ(""); router.push(href); };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t.open} data-search-trigger
        className={`size-11 grid place-items-center text-current transition-opacity duration-200 hover:opacity-70 ${className ?? ""}`}>
        <Search className="size-[21px]" strokeWidth={2} aria-hidden />
      </button>
      <Command.Dialog open={open} onOpenChange={setOpen} label={t.open} shouldFilter={false} loop
        overlayClassName="fixed inset-0 z-[80] bg-ink/30"
        contentClassName="fixed z-[81] inset-x-3 top-[10vh] mx-auto max-w-[640px] rounded-[var(--radius-lg)] bg-raised shadow-[0_30px_80px_-30px_rgb(0_0_0/0.55)] ring-1 ring-line overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-line">
          <Search className="size-5 text-ink-3 shrink-0" strokeWidth={1.75} aria-hidden />
          <Command.Input value={q} onValueChange={setQ} placeholder={t.placeholder}
            className="flex-1 h-14 bg-transparent outline-none text-[17px] placeholder:text-ink-3" />
          {loading && <Loader2 className="size-4 animate-spin text-ink-3" strokeWidth={1.75} aria-hidden />}
          <kbd className="hidden sm:inline text-[14px] text-ink-3 num">Esc</kbd>
        </div>
        <Command.List className="max-h-[60vh] overflow-auto p-2">
          {q.trim().length < 2 && recent.length > 0 && (
            <Command.Group heading={t.recent} className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[14px] [&_[cmdk-group-heading]]:text-ink-3">
              {recent.map((r) => (
                <Command.Item key={r} value={`recent-${r}`} onSelect={() => setQ(r)} className="flex items-center gap-3 min-h-11 px-3 rounded-[var(--radius-sm)] cursor-pointer data-[selected=true]:bg-surface">
                  <Clock className="size-4 text-ink-3" strokeWidth={1.75} aria-hidden />{r}
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {q.trim().length >= 2 && !loading && hits.length === 0 && (
            <Command.Empty className="px-3 py-6 text-[17px]">
              <p className="font-semibold">{t.none.replace("{q}", q)}</p>
              <p className="mt-1 text-ink-2">{error ? t.error : t.noneLead}</p>
            </Command.Empty>
          )}
          {group(hits).map(([type, list]) => (
            <Command.Group key={type} heading={(t.types as Record<string, string>)[type] ?? type} className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[14px] [&_[cmdk-group-heading]]:text-ink-3">
              {list.map((h) => (
                <Command.Item key={h.href} value={h.href} onSelect={() => go(h.href)}
                  className="group flex items-center gap-3 min-h-12 px-3 py-2 rounded-[var(--radius-sm)] cursor-pointer data-[selected=true]:bg-surface">
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-[17px] truncate">{h.title}</span>
                    {h.snippet && <span className="block text-[14px] text-ink-2 truncate">{h.snippet}</span>}
                  </span>
                  <ArrowRight className="size-4 text-ink-3 opacity-0 group-data-[selected=true]:opacity-100 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden />
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
        <p className="border-t border-line px-4 py-2.5 text-[14px] text-ink-3">{t.hint}</p>
      </Command.Dialog>
    </>
  );
}
