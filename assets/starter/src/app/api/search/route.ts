import { NextResponse } from "next/server";
import { db, tr } from "@/lib/db";
import { defaultLocale, isLocale } from "@/i18n/config";
import { features } from "@/site/brand";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Hit = { type: "product" | "project" | "post"; title: string; href: string; snippet: string };

function snippet(text: string, q: string) {
  const plain = text.replace(/[#>*_`\[\]]/g, "").replace(/\s+/g, " ").trim();
  const i = plain.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return plain.slice(0, 140) + (plain.length > 140 ? "…" : "");
  const start = Math.max(0, i - 50);
  return (start > 0 ? "…" : "") + plain.slice(start, start + 140) + (start + 140 < plain.length ? "…" : "");
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 80);
  const locale = isLocale(url.searchParams.get("locale") ?? "") ? url.searchParams.get("locale")! : defaultLocale;
  if (q.length < 2) return NextResponse.json([]);
  const like = `%${q.toLowerCase().replace(/[%_\\]/g, (c) => "\\" + c)}%`;
  const loc = `$.${locale}`;
  const d = db();
  const out: Hit[] = [];

  const products = d.prepare(`SELECT slug,name,title,summary FROM products WHERE published=1 AND (
      lower(name) LIKE ? ESCAPE '\\' OR lower(json_extract(title,?)) LIKE ? ESCAPE '\\' OR lower(json_extract(summary,?)) LIKE ? ESCAPE '\\')
      ORDER BY sort LIMIT 20`).all(like, loc, like, loc, like) as Record<string, string>[];
  if (features.products) for (const p of products)
    out.push({ type: "product", title: `${p.name} · ${tr(p.title, locale)}`, href: `/${locale}/products/${p.slug}`, snippet: snippet(tr(p.summary, locale), q) });

  const projects = d.prepare(`SELECT slug,title,need,city FROM projects WHERE published=1 AND (
      lower(json_extract(title,?)) LIKE ? ESCAPE '\\' OR lower(json_extract(need,?)) LIKE ? ESCAPE '\\' OR lower(city) LIKE ? ESCAPE '\\')
      LIMIT 20`).all(loc, like, loc, like, like) as Record<string, string>[];
  if (features.projects) for (const p of projects)
    out.push({ type: "project", title: tr(p.title, locale), href: `/${locale}/projects/${p.slug}`, snippet: snippet(tr(p.need, locale), q) });

  const posts = d.prepare(`SELECT slug,title,excerpt FROM posts WHERE published=1 AND (
      lower(json_extract(title,?)) LIKE ? ESCAPE '\\' OR lower(json_extract(excerpt,?)) LIKE ? ESCAPE '\\' OR lower(json_extract(body,?)) LIKE ? ESCAPE '\\')
      ORDER BY date DESC LIMIT 20`).all(loc, like, loc, like, loc, like) as Record<string, string>[];
  if (features.news) for (const p of posts)
    out.push({ type: "post", title: tr(p.title, locale), href: `/${locale}/news/${p.slug}`, snippet: snippet(tr(p.excerpt, locale), q) });

  return NextResponse.json(out.slice(0, 20));
}
