import { notFound } from "next/navigation";
import Image from "next/image";
import { t, type Text } from "@/i18n/config";
import { SOLUTIONS } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { detailMeta, trail } from "@/lib/content/seo";
import { photo, photoAlt } from "@/lib/content/photos";
import { Close, ArrowLink, H2, PageHead } from "@/components/pages/blocks";
import { Reveal, MaskTitle } from "@/components/pages/reveal";
import { JsonLd } from "@/components/pages/json-ld";

const find = (slug: string) => SOLUTIONS.find((x) => x.slug === slug);
export function generateStaticParams() { return SOLUTIONS.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: PageProps<"/[locale]/solutions/[slug]">) {
  const { l } = await loc(params, "solutions");
  const s = find((await params).slug);
  return s ? detailMeta(l, `/solutions/${s.slug}`, t(s.h1 ?? s.name, l), t(s.lead, l)) : {};
}

export default async function SolutionPage({ params }: PageProps<"/[locale]/solutions/[slug]">) {
  const { l, p } = await loc(params, "solutions");
  const { slug } = await params;
  const s = find(slug);
  if (!s) notFound();
  const ph = photo(s.photo);
  const others = SOLUTIONS.filter((x) => x.slug !== slug);
  const list = (title: string, items: Text[]) => (
    <div>
      <MaskTitle lines={[title]} className={H2} />
      <Reveal kind="rise" as="ul" className="mt-8 grid gap-2">
        {items.map((x, i) => <li key={i} className="rounded-[var(--radius-md)] bg-surface px-5 py-4 text-[17px]">{t(x, l)}</li>)}
      </Reveal>
    </div>
  );
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.solutions.title, "/solutions"], [t(s.name, l), `/solutions/${slug}`])} />
      <PageHead title={t(s.h1 ?? s.name, l)} film={BANDS.solutions} />
      {/* picture and presentation side by side */}
      <section className="container-x grid items-center gap-8 pt-10 md:pt-14 lg:grid-cols-[590px_1fr] lg:gap-[60px] xl:px-[54px]" data-solution-hero>
        {ph && <div className="relative aspect-[16/9] overflow-hidden bg-surface"><Image quality={90} src={ph.src} alt={photoAlt(s.photo, l)} fill priority sizes="(min-width:1024px) 590px, 100vw" className="object-cover" /></div>}
        <p className="font-display text-[18px] leading-[1.75] text-ink-2 md:text-[20px]">{t(s.lead, l)}</p>
      </section>

      <section className="container-x mt-16 md:mt-24 grid gap-14 md:grid-cols-2 md:gap-20">
        {list(p.solutions.whenTitle, s.when)}
        {list(p.solutions.includesTitle, s.includes)}
      </section>

      {others.length > 0 && (
        <section className="container-x mt-16 md:mt-24">
          <h2 className="text-[17px] font-semibold text-ink-2">{p.solutions.others}</h2>
          <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-2">
            {others.map((o) => <li key={o.slug}><ArrowLink href={`/${l}/solutions/${o.slug}`}>{t(o.name, l)}</ArrowLink></li>)}
          </ul>
        </section>
      )}
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
