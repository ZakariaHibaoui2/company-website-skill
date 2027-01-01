import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n/config";
import { SITE_URL } from "@/lib/content/seo";
import { listProducts, listProjects, listPosts } from "@/lib/content/data";
import { AREAS, SECTORS, SERVICES, SOLUTIONS } from "@/site/business";
import { brand, features as on } from "@/site/brand";

export const dynamic = "force-dynamic";

/** Every public page in every language, with its alternates. lastmod is only given when the database knows it. */
export default function sitemap(): MetadataRoute.Sitemap {
  const products = on.products ? listProducts(defaultLocale) : [], projects = on.projects ? listProjects(defaultLocale) : [], posts = on.news ? listPosts(defaultLocale) : [];
  const last = (rows: { updated_at: number }[]) => (rows.length ? new Date(Math.max(...rows.map((r) => r.updated_at))) : undefined);
  const legal = new Date(brand.legalUpdated);
  type Entry = { p: string; m?: Date; pr: number };
  const paths: Entry[] = [
    { p: "", m: last([...products, ...projects, ...posts]), pr: 1 }, { p: "/quote", pr: 0.9 }, { p: "/contact", pr: 0.8 }, { p: "/about", pr: 0.5 },
    ...(on.products ? [{ p: "/products", m: last(products), pr: 0.9 }, ...products.map((x) => ({ p: `/products/${x.slug}`, m: new Date(x.updated_at), pr: 0.8 }))] : []),
    ...(on.solutions ? [{ p: "/solutions", pr: 0.7 }, ...SOLUTIONS.map((x) => ({ p: `/solutions/${x.slug}`, pr: 0.6 }))] : []),
    ...(on.services ? [{ p: "/services", pr: 0.8 }, ...SERVICES.map((x) => ({ p: `/services/${x.slug}`, pr: 0.7 }))] : []),
    ...(on.sectors ? [{ p: "/sectors", pr: 0.7 }, ...SECTORS.map((x) => ({ p: `/sectors/${x.slug}`, pr: 0.6 }))] : []),
    ...(on.areas ? AREAS.map((x) => ({ p: `/areas/${x.slug}`, pr: 0.7 })) : []),
    ...(on.projects ? [{ p: "/projects", m: last(projects), pr: 0.7 }, ...projects.map((x) => ({ p: `/projects/${x.slug}`, m: new Date(x.updated_at), pr: 0.6 }))] : []),
    ...(on.news ? [{ p: "/news", m: last(posts), pr: 0.6 }, ...posts.map((x) => ({ p: `/news/${x.slug}`, m: new Date(x.updated_at), pr: 0.5 }))] : []),
    ...(on.products && on.downloads ? [{ p: "/downloads", m: last(products), pr: 0.5 }] : []),
    ...["/legal", "/privacy", "/cookies"].map((p) => ({ p, m: legal, pr: 0.2 })),
  ];
  return paths.flatMap(({ p, m, pr }) => {
    const languages = { ...Object.fromEntries(locales.map((x) => [x, `${SITE_URL}/${x}${p}`])), "x-default": `${SITE_URL}/${defaultLocale}${p}` };
    return locales.map((l) => ({ url: `${SITE_URL}/${l}${p}`, ...(m ? { lastModified: m } : {}), priority: pr, alternates: { languages } }));
  });
}
