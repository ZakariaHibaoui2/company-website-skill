import Link from "next/link";
import { loc } from "@/lib/content/page";
import { routeMeta, trail } from "@/lib/content/seo";
import { listPosts } from "@/lib/content/data";
import { photo } from "@/lib/content/photos";
import { fmtDate } from "@/lib/content/format";
import { features } from "@/site/brand";
import { BANDS } from "@/site/media";
import { H2, PageHead } from "@/components/pages/blocks";
import { JsonLd } from "@/components/pages/json-ld";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/pages/reveal";
import { PostCard } from "@/components/sections/cards";

export const dynamic = "force-dynamic";
const CATS = ["advice", "guides", "news"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/news">) {
  const { l } = await loc(params, "news");
  return routeMeta(l, "/news");
}

export default async function NewsPage({ params, searchParams }: PageProps<"/[locale]/news">) {
  const { l, p, f, d } = await loc(params, "news");
  const cat = String((await searchParams).cat ?? "");
  const active = (CATS as readonly string[]).includes(cat) ? cat : "";
  const posts = listPosts(l, active || undefined);
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.news.title, "/news"])} />
      <PageHead title={p.news.title} lead={p.news.lead} film={BANDS.news} />
      <nav aria-label={p.news.title} className="container-x pt-6">
        <ul className="flex flex-wrap justify-center gap-x-6">
          {[{ k: "", label: p.news.all }, ...CATS.map((k) => ({ k: k as string, label: p.news.categories[k] }))].map((c) => (
            <li key={c.k || "all"}>
              <Link href={c.k ? `/${l}/news?cat=${c.k}` : `/${l}/news`} aria-current={active === c.k ? "page" : undefined} scroll={false}
                className={cn("relative inline-flex min-h-12 items-center text-[17px]", active === c.k ? "font-semibold text-ink" : "text-ink-2 hover:text-ink")}>
                {c.label}
                {active === c.k && <span aria-hidden className="absolute inset-x-0 -bottom-px h-[2px] bg-ink" />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="container-x pt-8 pb-16" data-posts>
        {!posts.length ? <p className="py-16 text-center text-ink-2">{p.news.empty}</p> : (
          <Reveal kind="rise" as="ul" className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((x) => (
              <li key={x.slug}><PostCard href={`/${l}/news/${x.slug}`} title={x.title} meta={`${p.news.categories[x.category as (typeof CATS)[number]]} · ${fmtDate(x.date, l)}`} src={photo(x.cover)?.src ?? null} more={d.ui.read} /></li>
            ))}
          </Reveal>
        )}
      </section>

      {features.newsletter && (
        <section className="bg-surface">
          <div className="container-x py-14 md:py-20 grid gap-8 md:grid-cols-2 items-end">
            <div>
              <h2 className={`${H2} max-w-[18ch]`}>{f.newsletterTitle}</h2>
              <p className="mt-3 text-[17px] text-ink-2">{f.newsletterLead}</p>
            </div>
            <NewsletterForm locale={l} t={f} />
          </div>
        </section>
      )}
    </>
  );
}
