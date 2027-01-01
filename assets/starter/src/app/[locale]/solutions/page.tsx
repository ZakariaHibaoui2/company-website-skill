import { t } from "@/i18n/config";
import { SOLUTIONS } from "@/site/business";
import { BANDS } from "@/site/media";
import { loc } from "@/lib/content/page";
import { routeMeta, trail } from "@/lib/content/seo";
import { photo } from "@/lib/content/photos";
import { Close, PageHead } from "@/components/pages/blocks";
import { CardGrid } from "@/components/sections/card-grid";
import { JsonLd } from "@/components/pages/json-ld";

export async function generateMetadata({ params }: PageProps<"/[locale]/solutions">) {
  const { l } = await loc(params, "solutions");
  return routeMeta(l, "/solutions");
}

export default async function SolutionsPage({ params }: PageProps<"/[locale]/solutions">) {
  const { l, p } = await loc(params, "solutions");
  const items = SOLUTIONS.map((s) => ({ href: `/${l}/solutions/${s.slug}`, title: t(s.name, l), lead: t(s.lead, l), src: photo(s.photo)?.src ?? null }));
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.solutions.title, "/solutions"])} />
      <PageHead title={p.solutions.title} lead={p.solutions.lead} film={BANDS.solutions} />
      <CardGrid items={items} locale={l} />
      <Close flush locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
