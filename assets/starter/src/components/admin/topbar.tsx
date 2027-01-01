"use client";
import { useEffect, useRef } from "react";
import { Menu as MenuIcon, Search, WifiOff, X } from "lucide-react";
import { useLive } from "./live-store";
import { useMobileNav } from "./shell";
import { _, staffLocale } from "@/site/text/staff";

/* Page header, the same everywhere: title, search, main action. "/" puts the cursor in the search field. */
export function TopBar({ title, count, before, search, actions }: {
  title: string; count?: number; before?: React.ReactNode; search?: React.ReactNode; actions?: React.ReactNode;
}) {
  const openNav = useMobileNav();
  const { conn, lostAt } = useLive();
  return (
    <header className="sticky top-0 z-20" data-topbar>
      <div className="bg-raised border-b px-4 md:px-6 min-h-[var(--top-h)] flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
        <button type="button" onClick={openNav} aria-label={_("Ouvrir le menu")} className="btn-icon lg:hidden -ms-2 !me-[-8px]"><MenuIcon size={20} strokeWidth={1.75} /></button>
        <div className="min-w-0 flex-1 flex items-center gap-3">
          {before}
          <h1 className="text-[20px] truncate">{title}</h1>
          {count != null && <span className="num tag bg-surface text-ink-2 font-semibold shrink-0">{count.toLocaleString(staffLocale)}</span>}
        </div>
        {search && <div className="order-last w-full md:order-none md:w-[clamp(220px,30vw,360px)]">{search}</div>}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {conn === "reconnecting" && (
        <div role="status" className="adm-late flex items-start gap-2.5 bg-warn-soft text-warn px-4 md:px-6 py-2 text-[13px]" data-offline>
          <WifiOff size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span><b className="font-semibold">{_("Connexion perdue")}{lostAt ? _(" à {0}", new Date(lostAt).toLocaleTimeString(staffLocale, { hour: "2-digit", minute: "2-digit" })) : ""}.</b>{" "}{_("Les demandes affichées datent de ce moment. Reconnexion automatique en cours.")}</span>
        </div>
      )}
    </header>
  );
}

export function SearchField({ value, onChange, onCommit, label, placeholder, suggestions, ...rest }: {
  value: string; onChange: (v: string) => void; onCommit?: (v: string) => void; label: string; placeholder: string; suggestions?: string[];
} & { [k: `data-${string}`]: string | boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || t.closest("input,textarea,select,[contenteditable],[role=dialog]")) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  return (
    <div className="relative">
      <Search size={16} strokeWidth={1.75} className="absolute start-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
      <input ref={ref} type="text" role="searchbox" enterKeyHint="search" autoComplete="off" value={value} aria-label={label} placeholder={placeholder} title={_("Raccourci : touche /")}
        list={suggestions?.length ? "recent-searches" : undefined}
        onChange={(e) => onChange(e.target.value)} onBlur={() => onCommit?.(value)}
        onKeyDown={(e) => { if (e.key === "Enter") onCommit?.(value); if (e.key === "Escape") onChange(""); }}
        className="input !ps-9 !pe-9 [&::-webkit-calendar-picker-indicator]:!hidden" {...rest} />
      {!!suggestions?.length && <datalist id="recent-searches">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
      {value && (
        <button type="button" onClick={() => { onChange(""); ref.current?.focus(); }} aria-label={_("Effacer la recherche")} className="absolute end-0 top-0 h-full w-10 grid place-items-center text-ink-3 hover:text-ink">
          <X size={16} strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}

/* Empty and error states share one shape: what happened, what to do. */
export function Notice({ icon: Icon, title, text, children }: { icon: typeof Search; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="card grid justify-items-center text-center px-6 py-14" data-empty>
      <Icon size={28} strokeWidth={1.5} className="text-ink-3" aria-hidden="true" />
      <h2 className="text-[17px] mt-3">{title}</h2>
      <p className="text-ink-2 mt-1.5 max-w-[52ch]">{text}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
