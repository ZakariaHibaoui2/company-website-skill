import { t } from "@/i18n/config";
import { SERVICES } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { routeMeta, trail } from "@/lib/content/seo";
import { photo } from "@/lib/content/photos";
import { Close, PageHead } from "@/components/pages/blocks";
import { CardGrid } from "@/components/sections/card-grid";
import { Zones } from "@/components/pages/zones";
import { JsonLd } from "@/components/pages/json-ld";

export async function generateMetadata({ params }: PageProps<"/[locale]/services">) {
  const { l } = await loc(params, "services");
  return routeMeta(l, "/services");
}

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const { l, p } = await loc(params, "services");
  const items = SERVICES.map((s) => ({ href: `/${l}/services/${s.slug}`, title: t(s.name, l), lead: t(s.lead, l), src: photo(s.photo)?.src ?? null }));
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.services.title, "/services"])} />
      <PageHead title={p.services.title} lead={p.services.lead} film={BANDS.services} />
      <CardGrid items={items} locale={l} />
      <Zones locale={l} title={p.services.zones} lead={p.services.zonesLead} />
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
