import Link from "next/link";
import { t } from "@/i18n/config";
import { SECTORS } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { routeMeta, trail } from "@/lib/content/seo";
import { Close, PageHead } from "@/components/pages/blocks";
import { SectorIcon } from "@/components/pages/sector-icon";
import { JsonLd } from "@/components/pages/json-ld";
import { Reveal } from "@/components/pages/reveal";

export async function generateMetadata({ params }: PageProps<"/[locale]/sectors">) {
  const { l } = await loc(params, "sectors");
  return routeMeta(l, "/sectors");
}

export default async function SectorsPage({ params }: PageProps<"/[locale]/sectors">) {
  const { l, p } = await loc(params, "sectors");
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.sectors.title, "/sectors"])} />
      <PageHead title={p.sectors.title} lead={p.sectors.lead} film={BANDS.sectors} />
      <section className="container-x pt-10 md:pt-14" data-sectors-grid>
        <Reveal kind="rise" as="ul" className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
          {SECTORS.map((s) => (
            <li key={s.slug}>
              <Link href={`/${l}/sectors/${s.slug}`} className="co-card group flex h-full flex-col items-center px-6 pt-8 pb-7 text-center">
                <span className="grid size-24 place-items-center bg-[var(--mint)]"><SectorIcon icon={s.icon} className="size-12 text-[var(--blue)]" /></span>
                <span className="mt-6 font-display text-[22px] font-[600] leading-[1.35]">{t(s.name, l)}</span>
                <span className="mt-2 line-clamp-3 text-[16px] leading-[1.6] text-ink-2">{t(s.lead, l)}</span>
              </Link>
            </li>
          ))}
        </Reveal>
      </section>
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
