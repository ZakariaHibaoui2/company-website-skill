import "server-only";
import fs from "node:fs";
import { db, tr } from "@/lib/db";
import { inData } from "@/lib/data-dir";
import { t, type Locale } from "@/i18n/config";
import { FACETS, FAMILIES, FIGURE } from "@/site/business";
import { fmt } from "./format";
import { addPhotos, photo } from "./photos";
import type { CardProduct } from "@/components/pages/product-card";

/* Read-only access to the published content. Never writes, and survives an empty database. */

export type Product = {
  slug: string; family: string; name: string; title: string; summary: string;
  figure: number | null; figure2: number | null; facets: Record<string, string>; specs: Record<string, string>;
  images: string[]; datasheet: string | null; sample: boolean; updated_at: number;
};
export type Project = {
  slug: string; title: string; sector: string; city: string; client: string | null;
  need: string; solution: string; figure: number | null; photos: string[]; date: string | null; sample: boolean; updated_at: number;
};
export type Post = {
  slug: string; category: string; title: string; excerpt: string; body: string; cover: string | null; date: string; sample: boolean; updated_at: number;
};

type Row = Record<string, unknown>;
const json = <T,>(v: unknown, fallback: T): T => { try { return (JSON.parse(String(v)) as T) ?? fallback; } catch { return fallback; } };
const num = (v: unknown) => (v == null || v === "" ? null : Number(v));
const str = (v: unknown) => (v == null || v === "" ? null : String(v));

let upMtime = 0;
/** Uploaded photos (staff area) become resolvable by photo(); re-read only when the list changes. */
function loadUploads() {
  try {
    const f = inData("uploaded-photos.json");
    const m = fs.statSync(f).mtimeMs;
    if (m !== upMtime) { upMtime = m; addPhotos(JSON.parse(fs.readFileSync(f, "utf8"))); }
  } catch { /* no uploads yet */ }
}
function rows(sql: string, ...args: (string | number)[]): Row[] {
  loadUploads();
  try { return db().prepare(sql).all(...args) as Row[]; } catch { return []; }
}

const toProduct = (r: Row, l: Locale): Product => ({
  slug: String(r.slug), family: String(r.family), name: String(r.name), title: tr(String(r.title), l), summary: tr(String(r.summary ?? ""), l),
  figure: num(r.figure), figure2: num(r.figure2), facets: json(r.facets, {}), specs: json(r.specs, {}),
  images: json<string[]>(r.images, []), datasheet: str(r.datasheet), sample: !!Number(r.sample), updated_at: Number(r.updated_at),
});
const toProject = (r: Row, l: Locale): Project => ({
  slug: String(r.slug), title: tr(String(r.title), l), sector: String(r.sector ?? ""), city: String(r.city ?? ""), client: r.client ? tr(String(r.client), l) || null : null,
  need: tr(String(r.need ?? ""), l), solution: tr(String(r.solution ?? ""), l), figure: num(r.figure), photos: json<string[]>(r.photos, []), date: str(r.date), sample: !!Number(r.sample), updated_at: Number(r.updated_at),
});
const toPost = (r: Row, l: Locale): Post => ({
  slug: String(r.slug), category: String(r.category), title: tr(String(r.title), l), excerpt: tr(String(r.excerpt ?? ""), l), body: tr(String(r.body ?? ""), l),
  cover: str(r.cover), date: String(r.date), sample: !!Number(r.sample), updated_at: Number(r.updated_at),
});

export const listProducts = (l: Locale) => rows("SELECT * FROM products WHERE published = 1 ORDER BY sort, figure, name").map((r) => toProduct(r, l));
export const getProduct = (slug: string, l: Locale) => { const [r] = rows("SELECT * FROM products WHERE slug = ? AND published = 1", slug); return r ? toProduct(r, l) : null; };
/** Same range first, then the closest key figure. */
export function similarProducts(p: Product, l: Locale, n = 3) {
  const far = (x: Product) => (x.family === p.family ? 0 : 1e6) + Math.abs((x.figure ?? 0) - (p.figure ?? 0));
  return listProducts(l).filter((x) => x.slug !== p.slug).sort((a, b) => far(a) - far(b)).slice(0, n);
}
/** "100 kVA" in the language of the page; null when unknown or when the business has no key figure. */
export const figureText = (n: number | null | undefined, l: Locale) => (n == null || !FIGURE ? null : `${fmt(n, l, 2)} ${t(FIGURE.unit, l)}`);
export const rangeOf = (n: number | null) => (n == null || !FIGURE ? null : FIGURE.ranges.find((r) => n <= r.max)?.key ?? null);

export type Filter = { key: string; label: string; options: { value: string; label: string }[] };
/** Filters of the catalogue: product range, key figure, then FACETS. Only values that exist in the products are offered. */
export function catalogue(l: Locale, familyLabel: string): { cards: CardProduct[]; filters: Filter[] } {
  const cards = listProducts(l).map((p) => toCard(p, l));
  const all: Filter[] = [
    { key: "family", label: familyLabel, options: FAMILIES.map((f) => ({ value: f.key, label: t(f.name, l) })) },
    ...(FIGURE ? [{ key: "range", label: t(FIGURE.label, l), options: FIGURE.ranges.map((r) => ({ value: r.key, label: t(r.label, l) })) }] : []),
    ...FACETS.map((f) => ({ key: f.key, label: t(f.label, l), options: f.options.map((o) => ({ value: o.value, label: t(o.label, l) })) })),
  ];
  return { cards, filters: all.map((f) => ({ ...f, options: f.options.filter((o) => cards.some((c) => c.values[f.key] === o.value)) })) };
}
export const toCard = (p: Product, l: Locale): CardProduct => ({
  slug: p.slug, name: p.name, title: p.title, figure: figureText(p.figure, l), photo: photo(p.images[0]), sample: p.sample,
  values: { family: p.family, ...(rangeOf(p.figure) ? { range: rangeOf(p.figure)! } : {}), ...p.facets },
});

export const listProjects = (l: Locale, n = 200) => rows("SELECT * FROM projects WHERE published = 1 ORDER BY COALESCE(date, '') DESC, updated_at DESC, id DESC LIMIT ?", n).map((r) => toProject(r, l));
export const getProject = (slug: string, l: Locale) => { const [r] = rows("SELECT * FROM projects WHERE slug = ? AND published = 1", slug); return r ? toProject(r, l) : null; };
export const listPosts = (l: Locale, cat?: string, n = 200) => (cat ? rows("SELECT * FROM posts WHERE published = 1 AND category = ? ORDER BY date DESC LIMIT ?", cat, n) : rows("SELECT * FROM posts WHERE published = 1 ORDER BY date DESC LIMIT ?", n)).map((r) => toPost(r, l));
export const getPost = (slug: string, l: Locale) => { const [r] = rows("SELECT * FROM posts WHERE slug = ? AND published = 1", slug); return r ? toPost(r, l) : null; };

/** Proof counted from what is published on the site, never typed by hand. */
export function getProof() {
  const [r] = rows("SELECT COUNT(*) AS projects, COUNT(DISTINCT NULLIF(TRIM(city), '')) AS cities FROM projects WHERE published = 1 AND sample = 0");
  return { projects: Number(r?.projects ?? 0), cities: Number(r?.cities ?? 0) };
}
export type Proof = ReturnType<typeof getProof>;
