import { notFound } from "next/navigation";
import Link from "next/link";
import { t } from "@/i18n/config";
import { features } from "@/site/brand";
import { AREAS, SECTORS, SERVICES } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { detailMeta, faqLd, serviceLd, trail } from "@/lib/content/seo";
import { getProduct, listProjects, toCard, type Product } from "@/lib/content/data";
import { cover } from "@/lib/content/photos";
import { fill } from "@/lib/content/format";
import { ArrowLink, Close, PageHead, SectionTitle } from "@/components/pages/blocks";
import { ProductCard } from "@/components/pages/product-card";
import { ProjectCard } from "@/components/sections/cards";
import { SectorIcon } from "@/components/pages/sector-icon";
import { Reveal } from "@/components/pages/reveal";
import { JsonLd } from "@/components/pages/json-ld";
import { CallbackForm } from "@/components/forms/callback-form";

export const dynamic = "force-dynamic";
const find = (city: string) => AREAS.find((x) => x.slug === city);
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export async function generateMetadata({ params }: PageProps<"/[locale]/areas/[city]">) {
  const { l, p } = await loc(params, "areas");
  const c = find((await params).city);
  return c ? detailMeta(l, `/areas/${c.slug}`, fill(p.city.title, { city: t(c.name, l) }), t(c.text, l)) : {};
}

/** Local page: needs of this city, delivery, services, models, published projects nearby and real questions. */
export default async function AreaPage({ params }: PageProps<"/[locale]/areas/[city]">) {
  const { l, p, f, d } = await loc(params, "areas");
  const c = find((await params).city);
  if (!c) notFound();
  const name = t(c.name, l), w = p.city, path = `/areas/${c.slug}`;
  const title = fill(w.title, { city: name });
  const quote = `/${l}/quote?area=${c.slug}`;
  // a project belongs here when its city is this one, under any spelling (also = other towns, "Town A|Town B")
  const names = [...Object.values(c.name), ...(c.also?.split("|") ?? [])].filter(Boolean).map((x) => plain(x!));
  const projects = features.projects ? listProjects(l).filter((x) => names.some((n) => plain(x.city).includes(n))) : [];
  const products = features.products ? c.products.map((s) => getProduct(s, l)).filter((x): x is Product => !!x).map((x) => toCard(x, l)) : [];
  const faq = c.faq.map((x) => ({ q: t(x.q, l), a: t(x.a, l) }));
  const h2 = "font-display text-[clamp(26px,2.4vw,36px)] font-[700] leading-[1.2]";
  return (
    <>
      <JsonLd data={[
        trail(l, p.common.home, [title, path]),
        serviceLd({ l, path, name: title, description: t(c.text, l), city: name }),
        ...(faq.length ? [faqLd(faq)] : []),
      ]} />
      <PageHead title={title} lead={t(c.text, l)} film={BANDS.areas}>
        <Link href={quote} className="btn btn-primary">{p.common.quote}</Link>
        <Link href={`/${l}/contact`} className="btn btn-ghost">{p.contact.title}</Link>
      </PageHead>

      {features.sectors && c.needs.length > 0 && (
        <section className="container-x pt-16 md:pt-20" data-city-needs>
          <SectionTitle title={fill(w.needs, { city: name })} />
          <Reveal kind="rise" as="ul" className="grid gap-[22px] md:grid-cols-3">
            {c.needs.map((n) => {
              const s = SECTORS.find((x) => x.slug === n.sector);
              return s && (
                <li key={n.sector}>
                  <Link href={`/${l}/sectors/${n.sector}`} className="co-card group flex h-full flex-col items-center px-6 pt-8 pb-7 text-center">
                    <span className="grid size-20 place-items-center bg-[var(--mint)]"><SectorIcon icon={s.icon} className="size-10 text-[var(--blue)]" /></span>
                    <h3 className="mt-6 font-display text-[21px] font-[600] leading-[1.35] group-hover:text-blue">{t(s.name, l)}</h3>
                    <span className="mt-2 text-[16px] leading-[1.6] text-ink-2">{t(n.text, l)}</span>
                  </Link>
                </li>
              );
            })}
          </Reveal>
        </section>
      )}

      <section className="section-grey mt-16 py-16 md:mt-20 md:py-20" data-city-services>
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className={h2}>{w.delivery}</h2>
            <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.7] text-ink-2">{t(c.delivery, l)}</p>
          </div>
          {features.services && (
            <div>
              <h2 className={h2}>{fill(w.servicesTitle, { city: name })}</h2>
              <ul className="mt-3 grid">
                {c.services.map((n) => {
                  const s = SERVICES.find((x) => x.slug === n.slug);
                  return s && (
                    <li key={n.slug} className="border-b border-line py-4">
                      <ArrowLink href={`/${l}/services/${n.slug}`}>{t(s.name, l)}</ArrowLink>
                      <p className="text-[16px] leading-[1.6] text-ink-2">{t(n.text, l)}</p>
                    </li>
                  );
                })}
              </ul>
              <ArrowLink href={`/${l}/services`} className="mt-4">{w.allServices}</ArrowLink>
            </div>
          )}
        </div>
      </section>

      {products.length > 0 && (
        <section className="container-x pt-16 md:pt-20" data-city-products>
          <SectionTitle title={w.products} />
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-3">
            {products.map((x) => <li key={x.slug}><ProductCard p={x} href={`/${l}/products/${x.slug}`} details={d.ui.details} sizes="(min-width:640px) 30vw, 92vw" /></li>)}
          </ul>
          <div className="mt-8 text-center"><ArrowLink href={`/${l}/products`}>{w.allProducts}</ArrowLink></div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="container-x pt-16 md:pt-20" data-city-projects>
          <SectionTitle title={p.common.relatedProjects} />
          <ul className="flex flex-wrap justify-center gap-5">
            {projects.map((x) => <li key={x.slug} className="w-full max-w-[420px]"><ProjectCard href={`/${l}/projects/${x.slug}`} title={x.title} src={cover(x.photos)?.src ?? null} more={d.ui.viewProject} /></li>)}
          </ul>
        </section>
      )}

      {faq.length > 0 && (
        <section className="container-x pt-16 md:pt-20" data-city-faq>
          <SectionTitle title={w.faq} />
          <div className="mx-auto max-w-[860px]">
            {faq.map((x) => (
              <div key={x.q} className="border-b border-line py-6 first:border-t">
                <h3 className="font-display text-[19px] font-[700] leading-[1.4]">{x.q}</h3>
                <p className="mt-2 text-[17px] leading-[1.65] text-ink-2">{x.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section-grey mt-16 md:mt-20">
        <div className="container-x grid gap-10 py-14 md:grid-cols-[1fr_1.4fr] md:py-20">
          <div>
            <h2 className={h2}>{f.callbackTitle}</h2>
            <p className="mt-3 text-ink-2">{f.callbackLead}</p>
          </div>
          <CallbackForm locale={l} t={f} />
        </div>
      </section>

      {AREAS.length > 1 && (
        <section className="container-x pt-14 text-center" data-city-others>
          <h2 className="text-[19px] font-semibold">{w.others}</h2>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-8 gap-y-1">
            {AREAS.filter((x) => x.slug !== c.slug).map((x) => <li key={x.slug}><ArrowLink href={`/${l}/areas/${x.slug}`}>{t(x.name, l)}</ArrowLink></li>)}
          </ul>
        </section>
      )}
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} href={quote} />
    </>
  );
}
