import { notFound } from "next/navigation";
import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { ViewTransition } from "react";
import { FileDown, MessageCircle, Phone } from "lucide-react";
import { t } from "@/i18n/config";
import { FAMILIES, FIGURE } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { getProduct, similarProducts, toCard } from "@/lib/content/data";
import { specRows } from "@/lib/content/spec-rows";
import { photosOf } from "@/lib/content/photos";
import { productMeta, productLd, trail } from "@/lib/content/seo";
import { fmt, fill } from "@/lib/content/format";
import { Gallery } from "@/components/pages/gallery";
import { NoPhoto } from "@/components/pages/no-photo";
import { ProductCard } from "@/components/pages/product-card";
import { JsonLd } from "@/components/pages/json-ld";
import { Close, SampleNotice, telLink, waLink } from "@/components/pages/blocks";
import { PageBand } from "@/components/sections/band";
import { SectionHeading } from "@/components/sections/cards";
import { BuyBar } from "@/components/sections/buy-bar";
import { Reveal } from "@/components/pages/reveal";
import { CallbackForm } from "@/components/forms/callback-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/products/[slug]">) {
  const { l } = await loc(params, "products");
  const { slug } = await params;
  const pr = getProduct(slug, l);
  return pr ? productMeta(pr, l) : {};
}

const hasFile = (pub: string | null) => !!pub && fs.existsSync(path.join(process.cwd(), "public", pub));

/** Photos and key figure first, one clear action, then the full sheet, a call-back form and similar models. No price, ever. */
export default async function ProductPage({ params }: PageProps<"/[locale]/products/[slug]">) {
  const { l, p, f, d } = await loc(params, "products");
  const { slug } = await params;
  const pr = getProduct(slug, l);
  if (!pr) notFound();
  const w = p.product;
  const quote = `/${l}/quote?model=${pr.slug}`;
  const photos = photosOf(pr.images);
  const similar = similarProducts(pr, l).map((x) => toCard(x, l));
  const family = FAMILIES.find((x) => x.key === pr.family);
  const datasheet = hasFile(pr.datasheet) ? pr.datasheet : null;
  const wa = waLink(fill(w.whatsappMsg, { model: pr.name }));
  const figures = FIGURE && pr.figure != null
    ? [{ label: t(FIGURE.label, l), value: pr.figure }, ...(FIGURE.second && pr.figure2 != null ? [{ label: t(FIGURE.second, l), value: pr.figure2 }] : [])] : [];

  return (
    <>
      <JsonLd data={[
        trail(l, p.common.home, [p.products.title, "/products"], [pr.name, `/products/${pr.slug}`]),
        productLd(pr, l, photos[0]?.src),
      ]} />

      <PageBand title={pr.title} film={BANDS.products} crumbsLabel={d.ui.crumbs}
        crumbs={[{ name: d.ui.catalogue, href: `/${l}/products` }, ...(family ? [{ name: t(family.name, l), href: `/${l}/products?family=${pr.family}` }] : []), { name: pr.name }]} />

      <section className="container-x grid gap-8 *:min-w-0 pt-8 pb-14 md:pt-14 md:pb-20 lg:grid-cols-[1.12fr_1fr] lg:gap-14" data-product-hero>
        <Gallery photos={photos} alt={`${pr.name} ${pr.title}`} vtName={`product-img-${pr.slug}`} labels={{ prev: w.prev, next: w.next, photo: w.photo }} fallback={<NoPhoto />} />

        <div>
          <ViewTransition name={`product-name-${pr.slug}`} share="morph" default="none">
            <h2 className="font-display text-[clamp(32px,3vw,46px)] font-[600] leading-[1.2]"><bdi>{pr.name}</bdi></h2>
          </ViewTransition>
          <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.65] text-ink-2">{pr.summary}</p>

          {figures.length > 0 && (
            <dl className={`mt-7 grid bg-[var(--mist)] ${figures.length > 1 ? "grid-cols-2" : ""}`} aria-label={w.figureLead} data-figure>
              {figures.map((x, i) => (
                <div key={x.label} className={`flex flex-col px-5 py-5 md:px-7 ${i ? "border-s border-line" : ""}`}>
                  <dt className="text-[14px] font-[600] text-ink-2">{x.label}</dt>
                  <dd className="num mt-1 flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-[clamp(36px,3.2vw,50px)] font-[600] leading-[1.15] text-blue">{fmt(x.value, l, 2)}</span>
                    <span className="text-[16px] font-[600] text-blue">{t(FIGURE!.unit, l)}</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap" data-buy-main>
            <Link href={quote} className="btn btn-primary min-h-[56px] px-8 text-[19px]">{p.common.quote}</Link>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener" data-track="whatsapp" data-track-detail={pr.slug} className="btn btn-ghost min-h-[56px]"><MessageCircle className="size-5" strokeWidth={1.75} aria-hidden />{p.common.whatsapp}</a>
            ) : (
              <a href={telLink()} data-track="call" data-track-detail={pr.slug} className="btn btn-ghost min-h-[56px]"><Phone className="size-5" strokeWidth={1.75} aria-hidden />{p.common.call}</a>
            )}
          </div>
          {pr.sample && <div className="mt-4"><SampleNotice>{p.common.sampleNotice}</SampleNotice></div>}
        </div>
      </section>

      <section className="bg-[var(--mist)] py-12 md:py-[60px]" data-spec-table>
        <div className="container-x">
          <SectionHeading>{w.specs}</SectionHeading>
          <Reveal kind="rise" className="mx-auto mt-7 max-w-[920px]">
            <div className="co-card">
              <table className="co-table num text-[16px]">
                <caption className="sr-only">{w.specs} {pr.name}</caption>
                <tbody>
                  {specRows(l).map((r) => { const v = r.get(pr); return <tr key={r.label}><th scope="row" className="w-[42%]">{r.label}</th><td><bdi dir={/^\d/.test(v ?? "") ? "ltr" : undefined}>{v ?? "–"}</bdi></td></tr>; })}
                </tbody>
              </table>
            </div>
            <div className="mt-7 text-center">
              {datasheet ? (
                <a href={datasheet} download data-track="download" data-track-detail={pr.slug} className="btn btn-ghost bg-white">
                  <FileDown className="size-5" strokeWidth={1.75} aria-hidden />{w.datasheet}
                </a>
              ) : <p className="text-ink-2">{w.noDatasheet}</p>}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x grid items-start gap-8 py-14 md:grid-cols-[1fr_1.5fr] md:gap-14 md:py-20">
        <Reveal kind="rise">
          <h2 className="text-[clamp(26px,2.1vw,34px)] font-[600] leading-[1.3]">{f.callbackTitle}</h2>
          <p className="mt-2 text-[16px] text-ink-2">{f.callbackLead}</p>
        </Reveal>
        <CallbackForm locale={l} t={f} productSlug={pr.slug} />
      </section>

      {similar.length > 0 && (
        <section className="bg-[var(--mist)] py-12 md:py-[60px]" data-similar>
          <div className="container-x">
            <SectionHeading>{w.similar}</SectionHeading>
            <Reveal kind="rise" as="ul" className="mt-7 grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => <li key={s.slug}><ProductCard p={s} href={`/${l}/products/${s.slug}`} details={d.ui.details} /></li>)}
            </Reveal>
          </div>
        </section>
      )}

      <Close flush locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} href={quote} />
      <BuyBar label={d.ui.actions}>
        <Link href={quote} className="btn btn-primary min-h-[48px] flex-1 px-3 text-[17px]">{p.common.quote}</Link>
        <a href={telLink()} data-track="call" data-track-detail={pr.slug} aria-label={p.common.call} className="btn btn-ghost min-h-[48px] w-[52px] px-0"><Phone className="size-5" strokeWidth={1.75} aria-hidden /></a>
        {wa && <a href={wa} target="_blank" rel="noopener" data-track="whatsapp" data-track-detail={pr.slug} aria-label={p.common.whatsapp} className="btn btn-ghost min-h-[48px] w-[52px] px-0"><MessageCircle className="size-5" strokeWidth={1.75} aria-hidden /></a>}
      </BuyBar>
    </>
  );
}
