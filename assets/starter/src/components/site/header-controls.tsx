"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { locales, localeNames, type Locale } from "@/i18n/config";
import { brand } from "@/site/brand";
import type { NavItem } from "./nav-links";
import { ProductThumb } from "./product-thumb";

const swapTo = (path: string, l: Locale) => path.replace(/^\/[^/]+/, `/${l}`);

/** Arabic is spoken in many countries: its flag is only drawn for a Moroccan company, elsewhere the code is enough. */
function Flag({ l }: { l: Locale }) {
  if (l === "ar" && brand.country.code !== ("MA" as string)) return null;
  return (
    <svg viewBox="0 0 20 15" className="h-[15px] w-5 shrink-0" aria-hidden>
      {l === "fr" && <><path fill="#fff" d="M0 0h20v15H0z" /><path fill="#21468b" d="M0 0h6.67v15H0z" /><path fill="#e1000f" d="M13.33 0H20v15h-6.67z" /></>}
      {l === "ar" && <><path fill="#c1272d" d="M0 0h20v15H0z" /><path fill="none" stroke="#006233" strokeWidth=".9" d="M10 3.4l2.5 7.6L6 6.3h8L7.5 11z" /></>}
      {l === "en" && <><path fill="#012169" d="M0 0h20v15H0z" /><path stroke="#fff" strokeWidth="3" d="M0 0l20 15M20 0L0 15" /><path stroke="#c8102e" strokeWidth="1.2" d="M0 0l20 15M20 0L0 15" /><path stroke="#fff" strokeWidth="5" d="M10 0v15M0 7.5h20" /><path stroke="#c8102e" strokeWidth="3" d="M10 0v15M0 7.5h20" /></>}
    </svg>
  );
}

export function LangMenu({ locale, label }: { locale: Locale; label: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  if (locales.length < 2) return null;
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-label={`${label}: ${localeNames[locale]}`} onClick={() => setOpen((o) => !o)}
        className="co-lang flex min-h-11 items-center px-1 font-sans text-[16px] font-[600]">
        <span className="flex h-[29px] items-center gap-1.5 px-[5px]">
          <Flag l={locale} />{locale.toUpperCase()}
          <ChevronDown className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} strokeWidth={2.5} aria-hidden />
        </span>
      </button>
      <ul data-open={open || undefined} className="co-drop absolute end-0 top-full min-w-[150px] bg-white py-1.5 shadow-[0_0_14px_rgb(0_0_0/0.12)]">
        {locales.map((l) => (
          <li key={l}>
            <Link href={swapTo(path, l)} hrefLang={l} lang={l} tabIndex={open ? undefined : -1} aria-current={l === locale ? "true" : undefined}
              className={`flex min-h-11 items-center gap-2.5 px-4 text-[15px] text-[#333] hover:text-blue ${l === locale ? "font-[700]" : ""}`}><Flag l={l} />{localeNames[l]}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MobileMenu({ items, t, quoteHref }: { items: NavItem[]; quoteHref: string; t: { quote: string; menu: string; close: string } }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <div className="min-[1280px]:hidden">
      <button type="button" className="-ms-2 grid size-11 place-items-center" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t.close : t.menu} onClick={() => setOpen((o) => !o)}>
        {open ? <X className="size-7" strokeWidth={1.75} /> : <Menu className="size-7" strokeWidth={1.75} />}
      </button>
      {open && (
        <div id="mobile-nav" data-lenis-prevent className="fixed inset-x-0 top-[var(--bar-h)] z-40 h-[calc(100dvh-var(--bar-h))] overflow-auto bg-white pb-[calc(24px+env(safe-area-inset-bottom))] text-ink animate-in fade-in slide-in-from-top-2 duration-200">
          <nav className="container-x py-4">
            {items.map((n) => n.sub ? (
              <details key={n.label} className="group border-b border-line">
                <summary className="flex min-h-[52px] list-none items-center justify-between font-display text-[18px] font-[700] [&::-webkit-details-marker]:hidden">
                  {n.label}<ChevronDown className="size-5 transition-transform duration-200 group-open:rotate-180" strokeWidth={2} aria-hidden />
                </summary>
                <ul className="pb-3">
                  {n.sub.map((s) => n.panel ? (
                    <li key={s.href}>
                      <Link href={s.href} className="flex min-h-[66px] items-center gap-3.5 py-1.5 text-ink">
                        <ProductThumb item={s} />
                        <span className="min-w-0">
                          <span className="block font-display text-[16px] font-[600] leading-[1.35]">{s.label}</span>
                          {s.note && <span className="num block text-[14px] leading-[1.5] text-ink-2"><bdi dir="ltr">{s.note}</bdi></span>}
                        </span>
                      </Link>
                    </li>
                  ) : <li key={s.href}><Link href={s.href} className="flex min-h-11 items-center ps-3 text-[16px] text-ink-2">{s.label}</Link></li>)}
                  {n.panel && <li><Link href={n.panel.all.href} className="mt-1 flex min-h-11 items-center font-display text-[16px] font-[700] text-blue">{n.panel.all.label}</Link></li>}
                </ul>
              </details>
            ) : <Link key={n.label} href={n.href} className="flex min-h-[52px] items-center border-b border-line font-display text-[18px] font-[700]">{n.label}</Link>)}
            <Link href={quoteHref} className="btn btn-primary mt-7 w-full">{t.quote}</Link>
          </nav>
        </div>
      )}
    </div>
  );
}
