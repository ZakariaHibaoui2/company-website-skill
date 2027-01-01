"use client";
import { useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Searchable single-select (WAI-ARIA combobox + listbox). Submits `name` with the option value. */
export function Combobox({ name, label, options, placeholder, empty, defaultValue, optional }: {
  name: string; label: string; options: { value: string; label: string }[]; placeholder: string; empty: string; defaultValue?: string; optional?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue ?? "");
  const [query, setQuery] = useState(options.find((o) => o.value === defaultValue)?.label ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const shown = useMemo(() => {
    const sel = options.find((o) => o.value === value);
    if (sel && sel.label === query) return options; // show everything after a choice
    return options.filter((o) => norm(o.label).includes(norm(query)));
  }, [options, query, value]);

  const choose = (o: { value: string; label: string }) => { setValue(o.value); setQuery(o.label); setOpen(false); };
  const move = (d: number) => {
    setOpen(true);
    setActive((a) => { const n = Math.max(0, Math.min(shown.length - 1, a + d)); list.current?.children[n]?.scrollIntoView({ block: "nearest" }); return n; });
  };

  return (
    <div className="field relative" data-combobox>
      <label htmlFor={id}>{label}{optional && <span className="font-normal text-ink-3"> ({optional})</span>}</label>
      <div className="relative">
        <input id={id} role="combobox" aria-expanded={open} aria-controls={`${id}-l`} aria-autocomplete="list"
          aria-activedescendant={open && shown[active] ? `${id}-o-${active}` : undefined}
          className="input pe-11" placeholder={placeholder} value={query} autoComplete="off"
          onChange={(e) => { setQuery(e.target.value); setValue(""); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
            else if (e.key === "Enter" && open && shown[active]) { e.preventDefault(); choose(shown[active]); }
            else if (e.key === "Escape") setOpen(false);
          }} />
        <ChevronDown className={cn("pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 size-5 text-ink-3 transition-transform duration-200", open && "rotate-180")} strokeWidth={1.75} aria-hidden />
      </div>
      <input type="hidden" name={name} value={value} />
      {open && (
        <ul ref={list} id={`${id}-l`} role="listbox" aria-label={label}
          className="pop-in absolute z-30 top-full mt-1.5 inset-x-0 max-h-[280px] overflow-auto rounded-[var(--radius-md)] bg-raised p-1.5 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.35)] ring-1 ring-line origin-top">
          {shown.length ? shown.map((o, i) => (
            <li key={o.value} id={`${id}-o-${i}`} role="option" aria-selected={o.value === value}
              onMouseDown={(e) => { e.preventDefault(); choose(o); }} onMouseEnter={() => setActive(i)}
              className={cn("flex items-center gap-2 min-h-11 px-3 rounded-[var(--radius-sm)] cursor-pointer text-[17px]", i === active && "bg-surface")}>
              <span className="flex-1">{o.label}</span>
              {o.value === value && <Check className="size-4" strokeWidth={2} aria-hidden />}
            </li>
          )) : <li className="px-3 py-3 text-[17px] text-ink-3">{empty}</li>}
        </ul>
      )}
    </div>
  );
}
