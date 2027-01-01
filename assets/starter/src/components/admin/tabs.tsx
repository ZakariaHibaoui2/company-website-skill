"use client";
import type { ReactNode } from "react";

/* Small tab bar (view, language, filter). Left/right arrows, Home and End move between tabs, as the ARIA pattern asks. */
export function TabBar<T extends string>({ tabs, value, onChange, label, controls, className = "", ...rest }: {
  tabs: { id: T; label: ReactNode; lang?: string }[]; value: T; onChange: (v: T) => void; label: string; controls: string; className?: string;
} & { [k: `data-${string}`]: string | boolean }) {
  const key = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === value);
    const j = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    onChange(tabs[j].id);
    (e.currentTarget.children[j] as HTMLElement).focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={key} className={`inline-flex rounded-md bg-raised shadow-[inset_0_0_0_1px_var(--line)] p-[3px] ${className}`} {...rest}>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button key={t.id} type="button" role="tab" aria-selected={on} aria-controls={controls} tabIndex={on ? 0 : -1} lang={t.lang} onClick={() => onChange(t.id)}
            className={`inline-flex items-center justify-center gap-2 px-3 min-h-[34px] max-md:min-h-[42px] rounded-[2px] text-[13.5px] font-medium whitespace-nowrap transition-colors duration-150 ${on ? "bg-navy text-white" : "text-ink-2 hover:text-ink hover:bg-surface"}`}>
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
