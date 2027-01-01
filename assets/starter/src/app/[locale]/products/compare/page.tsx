import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { features } from "@/site/brand";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { getProduct, type Product } from "@/lib/content/data";
import { specRows } from "@/lib/content/spec-rows";
import { photo } from "@/lib/content/photos";
import { pageMeta } from "@/lib/content/seo";
import { Close, PageHead } from "@/components/pages/blocks";
import { NoPhoto } from "@/components/pages/no-photo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/products/compare">) {
  const { l, p } = await loc(params, "products");
  return { ...pageMeta(l, "/products/compare", p.compare.metaTitle, p.compare.lead), robots: { index: false, follow: true } };
}

/** Two or three models side by side; the rows that differ are tinted so the eye goes straight to them. */
export default async function ComparePage({ params, searchParams }: PageProps<"/[locale]/products/compare">) {
  if (!features.compare) notFound();
  const { l, p } = await loc(params, "products");
  const slugs = String((await searchParams).m ?? "").split(",").filter(Boolean).slice(0, 3);
  const items = slugs.map((s) => getProduct(s, l)).filter((x): x is Product => !!x);

  if (items.length < 2)
    return (
      <div className="pb-16 md:pb-24">
        <PageHead title={p.compare.title} lead={p.compare.empty} film={BANDS.products}>
          <Link href={`/${l}/products`} className="btn btn-primary">{p.compare.back}</Link>
        </PageHead>
      </div>
    );

  return (
    <>
      <PageHead title={p.compare.title} lead={p.compare.lead} film={BANDS.products} />
      <section className="container-x pt-10 pb-16 md:pb-20" data-compare-table>
        <div className="co-card overflow-x-auto" role="region" aria-label={p.compare.title} tabIndex={0}>
          <table className="co-table co-compare num table-fixed text-[16px]" style={{ minWidth: 120 + items.length * 168 }}>
            <caption className="sr-only">{p.compare.title}</caption>
            <thead>
              <tr>
                <th scope="col" className="w-[120px] md:w-[22%]"><span className="sr-only">{p.compare.model}</span></th>
                {items.map((x) => {
                  const ph = photo(x.images[0]);
                  return (
                    <th key={x.slug} scope="col" className="font-normal">
                      <span className="relative block aspect-[4/3] w-full overflow-hidden bg-surface">
                        {ph ? <Image quality={90} src={ph.src} alt="" fill sizes="(min-width:1024px) 520px, 420px" className="object-cover" /> : <NoPhoto />}
                      </span>
                      <Link href={`/${l}/products/${x.slug}`} className="mt-3 inline-flex min-h-11 items-center text-[20px] font-[600] underline-offset-4 hover:underline"><bdi>{x.name}</bdi></Link>
                      <span className="block"><Link href={`/${l}/quote?model=${x.slug}`} className="btn btn-primary min-h-11 px-3 text-[14px] md:text-[15px]">{p.common.quote}</Link></span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {specRows(l, true).map((r) => {
                const vals = items.map((x) => r.get(x) ?? "–");
                const differs = new Set(vals).size > 1;
                return (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    {vals.map((v, i) => <td key={i} data-differs={differs || undefined} className={r.key ? "text-[20px]" : undefined}><bdi dir={/^\d/.test(v) ? "ltr" : undefined}>{v}</bdi></td>)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-8 text-center"><Link href={`/${l}/products`} className="btn btn-ghost">{p.compare.back}</Link></div>
      </section>
      <Close flush locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
