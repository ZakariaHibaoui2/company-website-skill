import Image from "next/image";
import { Phone, MessageCircle } from "lucide-react";
import { loc } from "@/lib/content/page";
import { getProduct } from "@/lib/content/data";
import { quoteNeed } from "@/lib/content/quote";
import { routeMeta, trail } from "@/lib/content/seo";
import { t } from "@/i18n/config";
import { AREAS } from "@/site/business";
import { brand } from "@/site/brand";
import { PICTURES } from "@/site/media";
import { photo, photoAlt } from "@/lib/content/photos";
import { JsonLd } from "@/components/pages/json-ld";
import { QuoteForm } from "@/components/forms/quote-form";
import { PageHead, telLink, waLink } from "@/components/pages/blocks";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/quote">) {
  const { l } = await loc(params);
  return routeMeta(l, "/quote");
}

/** Goal page of the site. Links may bring ?area=<slug> (city filled in) and ?model=<slug> (model attached to the request). */
export default async function QuotePage({ params, searchParams }: PageProps<"/[locale]/quote">) {
  const { l, p, f } = await loc(params);
  const sp = await searchParams;
  const area = AREAS.find((c) => c.slug === sp.area);
  const pr = typeof sp.model === "string" ? getProduct(sp.model, l) : null;
  const ph = photo(PICTURES.quote), wa = waLink(p.common.whatsappHello);
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.quote.title, "/quote"])} />
      <PageHead title={p.quote.title} lead={p.quote.lead} />
      <div className="container-x pt-10 md:pt-14 pb-16 md:pb-24 grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <div className="hero-rise lg:sticky lg:top-[calc(var(--header-h)+32px)] self-start order-2 lg:order-1">
          <div className="hidden lg:block">
            {ph && (
              <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)] bg-surface">
                <Image quality={90} src={ph.src} alt={photoAlt(PICTURES.quote, l)} fill sizes="34vw" className="object-cover" />
              </div>
            )}
            <h2 className="mt-8 text-[17px] font-semibold">{p.quote.aside}</h2>
            {/* the path after sending, drawn as a connected line (uniform connectedness) */}
            <ol className="mt-4 relative ps-6 grid gap-4 text-[17px] text-ink-2 before:absolute before:start-[5px] before:top-2 before:bottom-2 before:w-[2px] before:bg-line">
              {p.quote.asideSteps.map((s) => (
                <li key={s} className="relative"><span aria-hidden className="absolute -start-6 top-[7px] size-[11px] rounded-full bg-bg ring-1 ring-ink-3" />{s}</li>
              ))}
            </ol>
          </div>
          <div className="lg:mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[17px]">
            <a href={telLink()} data-track="call" className="inline-flex items-center gap-2 min-h-11 text-ink-2 hover:text-ink"><Phone className="size-[18px]" strokeWidth={1.75} aria-hidden /><span className="num" dir="ltr">{brand.phone}</span></a>
            {wa && <a href={wa} target="_blank" rel="noopener" data-track="whatsapp" className="inline-flex items-center gap-2 min-h-11 text-ink-2 hover:text-ink"><MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden />{p.common.whatsapp}</a>}
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <QuoteForm city={area ? t(area.name, l) : undefined} locale={l} t={f} need={quoteNeed(l)} model={pr ? { slug: pr.slug, name: pr.name } : null} nextSteps={p.quote.asideSteps} />
        </div>
      </div>
    </>
  );
}
