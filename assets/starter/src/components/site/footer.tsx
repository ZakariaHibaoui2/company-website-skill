import Link from "next/link";
import { t as tt, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n";
import { AREAS } from "@/site/business";
import { brand, features as on } from "@/site/brand";
import { Logo } from "./logo";

/** Navy footer in four columns, links to the areas, legal line, brand strip. */
export function SiteFooter({ locale, t }: { locale: Locale; t: Dict }) {
  const { ui, nav } = t, c = t.pages.common;
  const l = (p: string) => `/${locale}${p}`;
  const links = ([
    [nav.about, "/about", true], [nav.products, "/products", on.products], [nav.solutions, "/solutions", on.solutions], [nav.services, "/services", on.services],
    [nav.sectors, "/sectors", on.sectors], [nav.projects, "/projects", on.projects], [nav.contact, "/contact", true],
  ] as [string, string, boolean][]).filter((x) => x[2]);
  const legal = [[t.footer.legal, "/legal"], [t.footer.privacy, "/privacy"], [t.footer.cookies, "/cookies"], [nav.contact, "/contact"]];
  const H = "font-sans text-[20px] font-[600] leading-[1.7] text-white";
  const A = "inline-flex min-h-11 items-center transition-colors duration-200 hover:text-break md:min-h-0";
  return (
    <footer className="on-dark mt-auto bg-[var(--navy)] text-white">
      <div className="container-x grid gap-10 py-[60px] text-center font-display text-[15px] leading-[1.6] md:grid-cols-2 md:text-start lg:grid-cols-[390px_170px_1fr_250px] lg:gap-7">
        <div>
          <p className={H}>{nav.about}</p>
          <p className="mx-auto mt-8 max-w-[44ch] md:mx-0">{tt(brand.about, locale)}</p>
          {brand.social.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-x-5 md:justify-start" aria-label={nav.follow}>
              {brand.social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener" className={A}>{s.name}</a></li>)}
            </ul>
          )}
        </div>
        <nav aria-label={ui.company}>
          <p className={H}>{ui.company}</p>
          <ul className="mt-7">
            {links.map(([n, h]) => <li key={h}><Link href={l(h)} className="inline-flex min-h-11 items-center text-[16px] transition-colors duration-200 hover:text-break md:min-h-[26px]">{n}</Link></li>)}
          </ul>
        </nav>
        <address className="not-italic">
          <p className={H}>{nav.contact}</p>
          <p className="mt-8">{tt(brand.address, locale)}</p>
          <p className="mt-1">{c.phone} <a href={`tel:${brand.phone.replace(/\s/g, "")}`} data-track="call" className={A}><span className="num" dir="ltr">{brand.phone}</span></a></p>
          <p>{c.email} <a href={`mailto:${brand.email}`} className={A} dir="ltr">{brand.email}</a></p>
          <p className="mt-1">{tt(brand.hours, locale)}</p>
        </address>
        <div className="md:justify-self-end">
          <Link href={l("")} aria-label={brand.name} className="inline-block"><Logo className="text-[34px]" /></Link>
        </div>
      </div>
      {on.areas && AREAS.length > 0 && (
        <nav aria-label={t.pages.services.zones} className="border-t border-white/15">
          <div className="container-x flex flex-col items-center gap-x-5 gap-y-1 py-4 text-center font-display text-[14px] text-white/80 lg:flex-row lg:text-start">
            <p className="shrink-0 font-[700] text-white">{t.pages.services.zones}</p>
            <ul className="flex flex-wrap justify-center gap-x-5">
              {AREAS.map((x) => <li key={x.slug}><Link href={l(`/areas/${x.slug}`)} className="inline-flex min-h-11 items-center transition-colors duration-200 hover:text-break md:min-h-7">{tt(x.name, locale)}</Link></li>)}
            </ul>
          </div>
        </nav>
      )}
      <div className="border-t border-white/15">
        <div className="container-x flex flex-col items-center gap-3 py-5 font-display text-[14px] md:flex-row md:justify-between xl:px-[54px]">
          <p>© {new Date().getFullYear()} <strong>{brand.name}</strong>. {t.footer.rights}</p>
          <ul className="flex flex-wrap justify-center">
            {legal.map(([n, h], i) => <li key={h} className={i ? "border-s border-white/20" : ""}><Link href={l(h)} className="inline-flex min-h-11 items-center px-5 hover:text-break md:min-h-5">{n}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="co-band pb-[env(safe-area-inset-bottom)]"><div className="grid h-[69px] place-items-center"><Logo className="text-[24px]" /></div></div>
    </footer>
  );
}
