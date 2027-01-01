import { notFound } from "next/navigation";
import { t } from "@/i18n/config";
import { SERVICES } from "@/site/business";
import { BANDS, PICTURES } from "@/site/media";
import { loc } from "@/lib/content/page";
import { detailMeta, serviceLd, trail } from "@/lib/content/seo";
import { photo, photoAlt } from "@/lib/content/photos";
import { ArrowLink, Figure, H2, PageHead } from "@/components/pages/blocks";
import { ProcessTrack } from "@/components/pages/process-track";
import { Zones } from "@/components/pages/zones";
import { JsonLd } from "@/components/pages/json-ld";
import { MaskTitle, Reveal } from "@/components/pages/reveal";
import { ServiceForm } from "@/components/forms/service-form";
import { LoopVideo } from "@/components/site/loop-video";

const find = (slug: string) => SERVICES.find((x) => x.slug === slug);
export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: PageProps<"/[locale]/services/[slug]">) {
  const { l } = await loc(params, "services");
  const s = find((await params).slug);
  return s ? detailMeta(l, `/services/${s.slug}`, t(s.h1 ?? s.name, l), t(s.lead, l)) : {};
}

/** One service: what it is beside a film or a photo, the steps, where it is available, and a short request form (#request). */
export default async function ServicePage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const { l, p, f } = await loc(params, "services");
  const { slug } = await params;
  const s = find(slug);
  if (!s) notFound();
  const title = t(s.h1 ?? s.name, l), body = photo(s.bodyPhoto ?? s.photo), pic = photo(PICTURES.serviceForm);
  return (
    <>
      <JsonLd data={[
        trail(l, p.common.home, [p.services.title, "/services"], [t(s.name, l), `/services/${slug}`]),
        serviceLd({ l, path: `/services/${slug}`, name: title, description: t(s.lead, l) }),
      ]} />
      <PageHead title={title} lead={t(s.lead, l)} film={s.band ?? BANDS.services} />

      <section className="container-x pt-[clamp(56px,7vw,104px)] grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16 items-center">
        <Reveal kind="rise"><p className="text-[17px] md:text-[21px] leading-[1.65] max-w-[64ch]">{t(s.body, l)}</p></Reveal>
        {s.bodyFilm
          ? <div className="relative aspect-video overflow-hidden bg-surface"><LoopVideo name={s.bodyFilm} /></div>
          : body && <Figure p={body} alt={photoAlt(body.name, l)} ratio="4/3" sizes="(min-width:1024px) 46vw, 100vw" />}
      </section>

      <section className="container-x mt-16 md:mt-24">
        <MaskTitle lines={[p.services.process]} className={`${H2} mb-12`} />
        <ProcessTrack steps={s.steps.map((x) => ({ title: t(x.title, l), text: t(x.text, l) }))} />
      </section>

      <div className="mt-16 md:mt-24"><Zones locale={l} title={p.services.zones} lead={p.services.zonesLead} /></div>

      <section id="request" className="container-x py-16 md:py-24 grid gap-10 lg:grid-cols-[1fr_1.6fr]" data-service-form>
        <div>
          <h2 className={H2}>{p.services.formTitle}</h2>
          <p className="mt-4 text-ink-2">{p.services.formLead}</p>
          <ul className="mt-10 grid gap-1">
            {SERVICES.filter((x) => x.slug !== slug).map((o) => <li key={o.slug}><ArrowLink href={`/${l}/services/${o.slug}`}>{t(o.name, l)}</ArrowLink></li>)}
          </ul>
          {pic && <Figure p={pic} alt={photoAlt(PICTURES.serviceForm, l)} ratio="4/3" sizes="(min-width:1024px) 34vw, 100vw" className="mt-10 hidden lg:block" />}
        </div>
        <ServiceForm locale={l} t={f} kind={slug === "support" ? "support" : "quote"} service={slug} />
      </section>
    </>
  );
}
