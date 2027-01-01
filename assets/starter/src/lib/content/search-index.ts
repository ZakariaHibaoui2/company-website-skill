import { t, type Locale } from "@/i18n/config";
import type { StaticEntry } from "@/components/pages/use-search";
import { AREAS, SECTORS, SERVICES, SOLUTIONS } from "@/site/business";
import { brand, features as on } from "@/site/brand";
import type { Dict } from "@/i18n";
import { fill } from "./format";

/** Static pages for search (the API covers products, projects and articles). */
export function staticIndex(l: Locale, d: Dict): StaticEntry[] {
  return [
    ...(on.services ? SERVICES.map((s) => ({ type: "service", title: t(s.name, l), href: `/${l}/services/${s.slug}`, keywords: `${s.slug} ${t(s.lead, l)}` })) : []),
    ...(on.sectors ? SECTORS.map((s) => ({ type: "sector", title: t(s.name, l), href: `/${l}/sectors/${s.slug}`, keywords: s.slug })) : []),
    ...(on.solutions ? SOLUTIONS.map((s) => ({ type: "page", title: t(s.name, l), href: `/${l}/solutions/${s.slug}`, keywords: t(s.lead, l) })) : []),
    ...(on.areas ? AREAS.map((c) => ({ type: "page", title: fill(d.pages.city.title, { city: t(c.name, l) }), href: `/${l}/areas/${c.slug}`, keywords: c.slug })) : []),
    { type: "page", title: d.pages.quote.metaTitle, href: `/${l}/quote`, keywords: "devis quote" },
    { type: "page", title: d.pages.contact.metaTitle, href: `/${l}/contact`, keywords: "contact telephone whatsapp" },
    ...(on.products && on.downloads ? [{ type: "page", title: d.pages.downloads.metaTitle, href: `/${l}/downloads`, keywords: "pdf catalogue" }] : []),
    { type: "page", title: d.pages.about.metaTitle, href: `/${l}/about`, keywords: brand.name },
  ];
}
