"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ProductThumb } from "./product-thumb";

export type MenuItem = { label: string; href: string; note?: string; photo?: string };
export type NavItem = {
  label: string; href: string; match?: string[]; sub?: MenuItem[];
  /** wide panel with photos: the link to everything and one highlighted card */
  panel?: { all: MenuItem; card: { label: string; text: string; href: string; photo: string } };
};

/*
  Desktop menu: plain links with a 2px line under the current page (it grows in on hover), and white dropdown panels.
  Panels open on hover (90 ms intent) or focus, close with Escape. Keyboard: Tab goes through the panel's links.
  The wide panel is placed against the end of the bar (the header's container), so it can never leave the screen.
*/
export function NavLinks({ label, items, locale }: { label: string; items: NavItem[]; locale: string }) {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [near, setNear] = useState(false); // the pointer or focus reached the menu: its photos may load
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => setOpen(null), [path]);
  useEffect(() => {
    if (open === null) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (timer.current) clearTimeout(timer.current);
      // focus inside the closing panel goes back to its menu link
      const at = document.activeElement;
      if (at?.closest(".co-drop") && nav.current?.contains(at)) at.closest<HTMLElement>("li[data-top]")?.querySelector("a")?.focus();
      setOpen(null);
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  const later = (v: number | null, ms: number) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(v), ms); };
  const isOn = (it: NavItem) => (it.href === `/${locale}` ? path === it.href : [it.href, ...(it.match ?? [])].some((m) => path === m || path.startsWith(m + "/")));

  return (
    <nav ref={nav} aria-label={label} className="hidden min-[1280px]:block" onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)}>
      <ul className="flex items-center gap-[clamp(12px,1vw,16px)] rtl:gap-[clamp(16px,1.6vw,26px)]">
        {items.map((it, k) => {
          const on = open === k;
          const tab = on ? undefined : -1;
          const close = () => setOpen(null);
          return (
            <li key={it.label} data-top className={it.panel ? "" : "relative"}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") later(it.sub ? k : null, 90); }}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") later(null, 160); }}
              onFocus={() => setOpen(it.sub ? k : null)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(null); }}>
              <Link href={it.href} aria-current={isOn(it) ? "page" : undefined} aria-expanded={it.sub ? on : undefined} data-open={on || undefined}
                className="co-nav block whitespace-nowrap py-2 font-display text-[15px] font-[700] rtl:text-[16px]">{it.label}</Link>
              {it.panel && it.sub && (
                <div data-open={on || undefined} className="co-drop absolute end-6 top-[calc(50%+20px)] w-[940px] pt-[calc((var(--bar-h)-40px)/2)] min-[1440px]:w-[1010px]">
                  <div className="grid grid-cols-[1fr_262px] bg-white shadow-[0_0_14px_rgb(0_0_0/0.1)]">
                    <div className="p-4">
                      <ul className="grid grid-cols-2 gap-x-2">
                        {it.sub.map((s) => (
                          <li key={s.href}>
                            <Link href={s.href} tabIndex={tab} onClick={close} className="group flex min-h-[74px] items-center gap-3.5 p-2.5 text-[#333] transition-colors duration-150 hover:bg-[var(--mist)] hover:text-blue focus-visible:text-blue">
                              <ProductThumb item={s} load={near} />
                              <span className="min-w-0">
                                <span className="block font-display text-[15px] font-[600] leading-[1.35]">{s.label}</span>
                                {s.note && <span className="num mt-0.5 block text-[13px] leading-[1.4] text-ink-2"><bdi dir="ltr">{s.note}</bdi></span>}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link href={it.panel.all.href} tabIndex={tab} onClick={close} className="group mx-2.5 mt-3 flex min-h-11 items-center justify-between border-t border-line pt-3 font-display text-[15px] font-[700] text-blue">
                        {it.panel.all.label}
                        <ArrowRight className="size-[18px] transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" strokeWidth={2} aria-hidden />
                      </Link>
                    </div>
                    <Link href={it.panel.card.href} tabIndex={tab} onClick={close} className="group flex flex-col bg-[var(--navy)] text-white focus-visible:outline-offset-[-4px]">
                      <span className="relative block min-h-[200px] flex-1 overflow-hidden">
                        {near && <Image src={it.panel.card.photo} alt="" fill sizes="262px" className="co-zoom object-cover" />}
                      </span>
                      <span className="block p-5">
                        <span className="block font-display text-[15px] font-[600] leading-[1.45]">{it.panel.card.text}</span>
                        <span className="mt-3 flex items-center gap-2 font-display text-[14px] font-[700] text-break">{it.panel.card.label}<ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={2} aria-hidden /></span>
                      </span>
                    </Link>
                  </div>
                </div>
              )}
              {it.sub && !it.panel && (
                <div data-open={on || undefined} className="co-drop absolute start-0 top-full w-[290px] pt-[calc((var(--bar-h)-40px)/2)]">
                  <ul className="bg-white py-4 shadow-[0_0_14px_rgb(0_0_0/0.1)]">
                    {it.sub.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} tabIndex={tab} onClick={close}
                          className="group flex items-center justify-between gap-3 px-[25px] py-[9px] font-display text-[15px] leading-[1.4] text-[#333] transition-colors duration-150 hover:text-blue focus-visible:text-blue">
                          {s.label}
                          <ChevronRight className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100" strokeWidth={2} aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
