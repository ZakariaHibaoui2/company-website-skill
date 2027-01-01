import { notFound } from "next/navigation";
import { t } from "@/i18n/config";
import { FIGURE, SECTORS } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { contentMeta, trail, articleLd } from "@/lib/content/seo";
import { getProject, listProjects } from "@/lib/content/data";
import { photosOf, coversFirst, cover, photoAlt } from "@/lib/content/photos";
import { fmtDate } from "@/lib/content/format";
import { Close, ArrowLink, H2, SampleNotice, PageHead } from "@/components/pages/blocks";
import { Gallery } from "@/components/pages/gallery";
import { JsonLd } from "@/components/pages/json-ld";
import { Reveal } from "@/components/pages/reveal";
import { RollingNumber } from "@/components/fx/rolling-number";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { l, d } = await loc(params, "projects");
  const { slug } = await params;
  const pr = getProject(slug, l);
  return pr ? contentMeta(l, `/projects/${slug}`, pr.title, `${pr.need} ${pr.solution}`, d.ui.project) : {};
}

/** Case study: facts, need, solution, photos. The client is named only when the company may name it. */
export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { l, p } = await loc(params, "projects");
  const { slug } = await params;
  const pr = getProject(slug, l);
  if (!pr) notFound();
  const sector = SECTORS.find((x) => x.slug === pr.sector);
  const photos = photosOf(coversFirst(pr.photos));
  const others = listProjects(l).filter((x) => x.slug !== slug).slice(0, 6);
  const w = p.projects;
  const facts: [string, React.ReactNode][] = [
    [w.client, pr.client || w.confidential],
    [w.city, pr.city || "–"],
    ...(FIGURE && pr.figure ? [[w.installed, <bdi key="f"><RollingNumber value={pr.figure} locale={l} /> {t(FIGURE.unit, l)}</bdi>] as [string, React.ReactNode]] : sector ? [[w.sector, t(sector.name, l)] as [string, React.ReactNode]] : []),
    [w.date, pr.date ? fmtDate(pr.date, l) : "–"],
  ];

  return (
    <>
      <JsonLd data={[
        trail(l, p.common.home, [w.title, "/projects"], [pr.title, `/projects/${slug}`]),
        articleLd({ l, path: `/projects/${slug}`, title: pr.title, text: pr.need, image: cover(pr.photos)?.src, published: pr.date, modified: pr.updated_at }),
      ]} />
      <PageHead title={pr.title} lead={[sector ? t(sector.name, l) : "", pr.city].filter(Boolean).join(", ")} film={BANDS.projects} />

      <section className="container-x mt-8">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-6 rounded-[var(--radius-lg)] bg-surface p-6 num">
          {facts.map(([k, v]) => <div key={k}><dt className="text-[14px] text-ink-3">{k}</dt><dd className="mt-1 text-[17px] font-semibold">{v}</dd></div>)}
        </dl>
        {pr.sample && <div className="mt-3"><SampleNotice>{p.common.sampleNotice}</SampleNotice></div>}
      </section>

      <section className="container-x mt-16 grid gap-12 md:grid-cols-2 md:gap-20">
        {([[w.need, pr.need], [w.solution, pr.solution]] as const).map(([title, text]) => (
          <Reveal key={title} kind="rise">
            <h2 className={H2}>{title}</h2>
            <p className="mt-5 text-[17px] leading-[1.65] text-ink-2 max-w-[56ch]">{text}</p>
          </Reveal>
        ))}
      </section>

      {photos.length > 0 && (
        <section className="container-x mt-16 md:mt-24 max-w-[1100px]" aria-label={w.photos}>
          <Gallery photos={photos} alt={pr.title} alts={photos.map((x) => photoAlt(x.name, l, pr.title))} labels={{ prev: p.product.prev, next: p.product.next, photo: p.product.photo }} ratio="3/2" />
        </section>
      )}

      {others.length > 0 && (
        <section className="container-x mt-16 md:mt-24">
          <h2 className="text-[17px] font-semibold text-ink-2">{w.others}</h2>
          <ul className="mt-3 grid gap-1">{others.map((o) => <li key={o.slug}><ArrowLink href={`/${l}/projects/${o.slug}`}>{o.title}</ArrowLink></li>)}</ul>
        </section>
      )}
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
