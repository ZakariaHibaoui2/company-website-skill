import type { Metadata } from "next";
import { defaultLocale, locales, t, type Locale } from "@/i18n/config";
import { brand } from "@/site/brand";
import { FACETS, FIGURE } from "@/site/business";
import { FILMS, PICTURES, type FilmName } from "@/site/media";
import { META } from "@/site/seo";
import { photo } from "./photos";
import type { Product } from "./data";

export const SITE_URL = (process.env.SITE_URL || "http://localhost:3100").replace(/\/$/, "");
const ogLocale = (l: Locale) => `${l}_${brand.country.code}`;
const BRAND = ` · ${brand.name}`;
const MAX_TITLE = 62;

/** Cut at a word, for texts written in the staff area. */
const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, "") + "…");
/** Text too short for a search description: complete it with the sentence about the company. */
const describe = (s: string, l: Locale) => clip(s.length < 115 ? `${s} ${t(brand.about, l)}` : s, 158);

/** path without the language, starting with "/"; "" for home. The company name is added when the title leaves room. */
export function pageMeta(locale: Locale, path: string, title: string, description: string, opts: { type?: "website" | "article" } = {}): Metadata {
  const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  languages["x-default"] = `/${defaultLocale}${path}`;
  const full = title.length + BRAND.length <= MAX_TITLE ? title + BRAND : title;
  // pages with their own opengraph-image file override this default picture
  const images = [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: brand.name }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: `/${locale}${path}`, languages },
    openGraph: { title, description, url: `/${locale}${path}`, type: opts.type ?? "website", siteName: brand.name, locale: ogLocale(locale), alternateLocale: locales.filter((l) => l !== locale).map(ogLocale), images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

const metaOf = (path: string, l: Locale) => META[path]?.[l] ?? META[path]?.[defaultLocale];

/** Fixed page: the words come from src/site/seo.ts, and a missing entry stops the build instead of publishing an empty title. */
export function routeMeta(locale: Locale, path: string, opts?: { type?: "website" | "article" }): Metadata {
  const m = metaOf(path, locale);
  if (!m) throw new Error(`src/site/seo.ts has no entry for "${path}"`);
  return pageMeta(locale, path, m[0], m[1], opts);
}
/** Page of one service, solution, sector or area: its own entry if someone wrote one, else its name and lead. */
export function detailMeta(locale: Locale, path: string, title: string, text: string): Metadata {
  const m = metaOf(path, locale);
  return pageMeta(locale, path, m?.[0] ?? title, m?.[1] ?? describe(text, locale));
}
/** Articles and projects from the database: title without its final bracket, text completed or cut to a useful length. */
export function contentMeta(locale: Locale, path: string, title: string, text: string, kind?: string): Metadata {
  const short = title.replace(/\s*\([^()]*\)\s*$/, "");
  const withKind = kind && short.length + kind.length + 3 + BRAND.length <= MAX_TITLE ? `${short} · ${kind}` : short;
  return pageMeta(locale, path, withKind, describe(text, locale), { type: "article" });
}
export function productMeta(p: Product, l: Locale): Metadata {
  const title = p.title.includes(p.name) || p.title.length + p.name.length + 1 + BRAND.length > MAX_TITLE ? p.title : `${p.title} ${p.name}`;
  return pageMeta(l, `/products/${p.slug}`, title, describe(p.summary, l));
}

/* ---------------- structured data ---------------- */
const ORG_ID = `${SITE_URL}/#organization`;
const LOGO = `${SITE_URL}${brand.logo.src}`;
const COUNTRY = { "@type": "Country", name: brand.country.name };

/** Only confirmed details are published as facts. With a confirmed address the company becomes a LocalBusiness. */
export const orgLd = () => ({
  "@context": "https://schema.org",
  "@type": brand.confirmed.address ? "LocalBusiness" : "Organization",
  "@id": ORG_ID,
  name: brand.name,
  url: SITE_URL,
  logo: LOGO,
  ...(photo(PICTURES.share) ? { image: `${SITE_URL}${photo(PICTURES.share)!.src}` } : {}),
  slogan: t(brand.tagline, defaultLocale),
  areaServed: COUNTRY,
  ...(brand.confirmed.phone ? { telephone: brand.phone } : {}),
  ...(brand.confirmed.email ? { email: brand.email } : {}),
  ...(brand.confirmed.address ? { address: { "@type": "PostalAddress", streetAddress: t(brand.address, defaultLocale), addressCountry: brand.country.code } } : {}),
  ...(brand.social.length ? { sameAs: brand.social.map((s) => s.href) } : {}),
});
const ORG_REF = { "@type": "Organization", "@id": ORG_ID, name: brand.name, url: SITE_URL, logo: { "@type": "ImageObject", url: LOGO } };

export const websiteLd = (l: Locale) => ({
  "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: brand.name, url: `${SITE_URL}/${l}`, inLanguage: l, publisher: { "@id": ORG_ID },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
});

/** Breadcrumb of an inner page: home, then [name, path without the language] for each level. */
export const trail = (l: Locale, home: string, ...items: [string, string][]) =>
  breadcrumbLd([{ name: home, path: `/${l}` }, ...items.map(([name, path]) => ({ name, path: `/${l}${path}` }))]);

export const serviceLd = (o: { l: Locale; path: string; name: string; description: string; city?: string }) => ({
  "@context": "https://schema.org", "@type": "Service", name: o.name, description: o.description, url: `${SITE_URL}/${o.l}${o.path}`, provider: ORG_REF,
  areaServed: o.city ? { "@type": "City", name: o.city } : COUNTRY,
});

export const faqLd = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
});

export const articleLd = (o: { l: Locale; path: string; title: string; text: string; image?: string | null; published?: string | null; modified?: number }) => ({
  "@context": "https://schema.org", "@type": "Article", headline: o.title, description: o.text, inLanguage: o.l,
  image: o.image ? `${SITE_URL}${o.image}` : `${SITE_URL}/${o.l}${o.path}/opengraph-image`,
  ...(o.published ? { datePublished: o.published } : {}),
  ...(o.modified ? { dateModified: new Date(o.modified).toISOString() } : {}),
  author: { "@type": "Organization", name: brand.name, url: SITE_URL }, publisher: ORG_REF, mainEntityOfPage: `${SITE_URL}/${o.l}${o.path}`,
});

/** No price and no rating: the company quotes on request. Indicative values (sample) are not published as properties. */
export const productLd = (p: Product, l: Locale, img?: string) => ({
  "@context": "https://schema.org", "@type": "Product", name: p.title.includes(p.name) ? p.title : `${p.title} ${p.name}`, sku: p.name, model: p.name, description: p.summary,
  brand: { "@type": "Brand", name: brand.name }, manufacturer: { "@id": ORG_ID, "@type": "Organization", name: brand.name },
  url: `${SITE_URL}/${l}/products/${p.slug}`,
  image: img ? `${SITE_URL}${img}` : `${SITE_URL}/${l}/products/${p.slug}/opengraph-image`,
  ...(p.sample ? {} : { additionalProperty: [
    FIGURE && p.figure != null && { "@type": "PropertyValue", name: t(FIGURE.label, l), value: p.figure, unitText: t(FIGURE.unit, l) },
    ...FACETS.map((f) => { const o = f.options.find((x) => x.value === p.facets[f.key]); return o && { "@type": "PropertyValue", name: t(f.label, l), value: t(o.label, l) }; }),
  ].filter(Boolean) }),
});

/** Self-hosted loop with a poster. Add `uploadDate` to the film when the company gives it. */
export const videoLd = (name: FilmName, title: string, description?: string) => ({
  "@context": "https://schema.org", "@type": "VideoObject", name: title, description: description ?? title,
  thumbnailUrl: `${SITE_URL}/video/${name}-poster.jpg`, contentUrl: `${SITE_URL}/video/${name}-1080.mp4`,
  ...((FILMS[name] as { uploadDate?: string }).uploadDate ? { uploadDate: (FILMS[name] as { uploadDate?: string }).uploadDate } : {}),
});
