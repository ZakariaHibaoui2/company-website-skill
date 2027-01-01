import { notFound } from "next/navigation";
import { t } from "@/i18n/config";
import { features } from "@/site/brand";
import { SECTORS } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { detailMeta, trail } from "@/lib/content/seo";
import { listProducts, listProjects, toCard } from "@/lib/content/data";
import { Close, ArrowLink, H2, PageHead } from "@/components/pages/blocks";
import { SectorIcon } from "@/components/pages/sector-icon";
import { ProductCard } from "@/components/pages/product-card";
import { ProjectList } from "@/components/pages/project-list";
import { JsonLd } from "@/components/pages/json-ld";
import { Reveal, MaskTitle } from "@/components/pages/reveal";

export const dynamic = "force-dynamic";
const find = (slug: string) => SECTORS.find((x) => x.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[locale]/sectors/[slug]">) {
  const { l } = await loc(params, "sectors");
  const s = find((await params).slug);
  return s ? detailMeta(l, `/sectors/${s.slug}`, t(s.h1 ?? s.name, l), t(s.lead, l)) : {};
}

export default async function SectorPage({ params }: PageProps<"/[locale]/sectors/[slug]">) {
  const { l, p, d } = await loc(params, "sectors");
  const { slug } = await params;
  const s = find(slug);
  if (!s) notFound();
  const [min, max] = s.figure ?? [0, Infinity];
  const products = features.products
    ? listProducts(l).filter((x) => s.families.includes(x.family) && (x.figure == null || (x.figure >= min && x.figure <= max))).slice(0, 6).map((x) => toCard(x, l)) : [];
  const projects = features.projects ? listProjects(l).filter((x) => x.sector === slug) : [];
  const sectorName = (k: string) => { const f = find(k); return f ? t(f.name, l) : k; };

  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.sectors.title, "/sectors"], [t(s.name, l), `/sectors/${slug}`])} />
      <PageHead title={t(s.h1 ?? s.name, l)} lead={t(s.lead, l)} film={s.band ?? BANDS.sectors}><SectorIcon icon={s.icon} className="size-12 text-blue" /></PageHead>

      {/* what matters: big plain statements */}
      <section className="container-x grid gap-10 pt-14 lg:grid-cols-[1fr_2fr]" data-sector-matters>
        <MaskTitle lines={[p.sectors.matters]} className={H2} />
        <Reveal kind="rise" as="ul" className="grid gap-2">
          {s.matters.map((m, i) => (
            <li key={i} className="rounded-[var(--radius-md)] bg-surface px-5 md:px-6 py-6 font-display font-[600] text-[clamp(22px,2.4vw,32px)] leading-tight">{t(m, l)}</li>
          ))}
        </Reveal>
      </section>

      {products.length > 0 && (
        <section className="container-x mt-16 md:mt-24" data-sector-products>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <h2 className={H2}>{p.common.relatedProducts}</h2>
            <ArrowLink href={`/${l}/products?family=${s.families.join(",")}`}>{p.common.seeAll}</ArrowLink>
          </div>
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((x) => <li key={x.slug}><ProductCard p={x} href={`/${l}/products/${x.slug}`} details={d.ui.details} /></li>)}
          </ul>
        </section>
      )}

      {features.projects && (
        <section className="container-x mt-16 md:mt-24">
          <h2 className={`${H2} mb-10`}>{p.common.relatedProjects}</h2>
          {projects.length
            ? <ProjectList projects={projects} locale={l} sectorName={sectorName} labels={{ city: p.projects.city, installed: p.projects.installed }} />
            : <p className="text-ink-2">{p.sectors.noProjects} <ArrowLink href={`/${l}/projects`} className="ms-2">{p.projects.title}</ArrowLink></p>}
        </section>
      )}
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
