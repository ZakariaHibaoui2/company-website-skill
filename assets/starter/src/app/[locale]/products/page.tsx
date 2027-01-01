import { Suspense } from "react";
import { loc } from "@/lib/content/page";
import { catalogue } from "@/lib/content/data";
import { routeMeta, trail } from "@/lib/content/seo";
import { features } from "@/site/brand";
import { BANDS } from "@/site/media";
import { Catalogue } from "@/components/pages/catalogue";
import { JsonLd } from "@/components/pages/json-ld";
import { Close, PageHead } from "@/components/pages/blocks";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/products">) {
  const { l } = await loc(params, "products");
  return routeMeta(l, "/products");
}

export default async function ProductsPage({ params }: PageProps<"/[locale]/products">) {
  const { l, p, d } = await loc(params, "products");
  const { cards, filters } = catalogue(l, p.products.family);
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.products.title, "/products"])} />
      <PageHead title={p.products.title} lead={p.products.lead} film={BANDS.products} />
      <Suspense fallback={<div className="container-x h-[60vh]" />}>
        <Catalogue products={cards} filters={filters} locale={l} t={p.products} details={d.ui.details} common={p.common} comparable={features.compare} />
      </Suspense>
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
