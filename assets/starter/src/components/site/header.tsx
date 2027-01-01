import Link from "next/link";
import { t as tt, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n";
import { SearchTrigger } from "@/components/pages/search-trigger";
import { staticIndex } from "@/lib/content/search-index";
import { listProducts, listProjects, figureText } from "@/lib/content/data";
import { cover, photo } from "@/lib/content/photos";
import { FAMILIES, SERVICES, SOLUTIONS } from "@/site/business";
import { brand, features as on } from "@/site/brand";
import { Logo } from "./logo";
import { HeaderShell } from "./header-shell";
import { NavLinks, type MenuItem, type NavItem } from "./nav-links";
import { LangMenu, MobileMenu } from "./header-controls";

/** One line per product range, with the span of its key figure counted from the published, confirmed products. */
function ranges(l: Locale): MenuItem[] {
  const products = listProducts(l);
  return FAMILIES.filter((f) => products.some((p) => p.family === f.key)).map((f) => {
    const list = products.filter((p) => p.family === f.key);
    const n = list.map((p) => p.figure).filter((x): x is number => x != null).sort((a, b) => a - b);
    const known = n.length > 0 && !list.some((p) => p.sample);
    const [lo, hi] = [n[0], n[n.length - 1]];
    return { label: tt(f.name, l), href: `/${l}/products?family=${f.key}`, photo: photo(f.photo)?.small, note: known ? (lo === hi ? figureText(hi, l)! : `${lo} – ${figureText(hi, l)}`) : undefined };
  });
}

/** White bar, menu on the right with dropdown panels, search, language and the quote button. */
export function SiteHeader({ locale, t }: { locale: Locale; t: Dict }) {
  const h = (p: string) => `/${locale}${p}`;
  const { ui, nav } = t;
  const fam = on.products ? ranges(locale) : [];
  const [last] = on.projects ? listProjects(locale, 1) : [];
  const lastPhoto = last && cover(last.photos)?.src;
  const items = [
    { label: ui.home, href: h("") },
    { label: ui.company, href: h("/about"), match: [h("/sectors")], sub: on.sectors ? [{ label: nav.about, href: h("/about") }, { label: nav.sectors, href: h("/sectors") }] : undefined },
    on.products && {
      label: nav.products, href: h("/products"), sub: fam.length > 1 ? fam : undefined,
      panel: fam.length > 2 && last && lastPhoto ? { all: { label: nav.all, href: h("/products") }, card: { label: nav.projects, text: last.title, href: h("/projects"), photo: lastPhoto } } : undefined,
    },
    on.solutions && { label: nav.solutions, href: h("/solutions"), sub: SOLUTIONS.map((s) => ({ label: tt(s.name, locale), href: h(`/solutions/${s.slug}`) })) },
    on.services && { label: nav.services, href: h("/services"), sub: SERVICES.map((s) => ({ label: tt(s.name, locale), href: h(`/services/${s.slug}`) })) },
    on.projects && { label: nav.projects, href: h("/projects") },
    on.products && on.downloads && { label: ui.documents, href: h("/downloads") },
    on.news && { label: nav.news, href: h("/news") },
    { label: nav.contact, href: h("/contact") },
  ].filter(Boolean) as NavItem[];
  return (
    <HeaderShell>
      <div className="container-x relative flex h-full items-center gap-3">
        <MobileMenu items={items} quoteHref={h("/quote")} t={{ quote: nav.quote, menu: nav.menu, close: nav.close }} />
        <Link href={h("")} className="flex min-w-0 items-center py-2 max-[1279px]:mx-auto min-[1280px]:shrink-0" aria-label={brand.name}>
          <Logo className="text-[19px] min-[1280px]:text-[25px]" />
        </Link>
        <div className="flex shrink-0 items-center gap-1 min-[1280px]:ms-auto min-[1280px]:gap-0.5 min-[1440px]:gap-1">
          <NavLinks label={nav.menu} items={items} locale={locale} />
          <SearchTrigger locale={locale} t={t.pages.search} pages={staticIndex(locale, t)} />
          <LangMenu locale={locale} label={nav.language} />
          {/* below 560px there is no room next to the logo: the button is in the menu */}
          <Link href={h("/quote")} className="btn btn-primary ms-1 min-h-10 whitespace-nowrap px-3 text-[14px] rtl:text-[15px] max-[1279px]:min-h-11 max-[559px]:hidden">{nav.quote}</Link>
        </div>
      </div>
    </HeaderShell>
  );
}
