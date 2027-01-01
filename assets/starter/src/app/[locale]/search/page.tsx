import { loc } from "@/lib/content/page";
import { pageMeta } from "@/lib/content/seo";
import { staticIndex } from "@/lib/content/search-index";
import { PageHead } from "@/components/pages/blocks";
import { SearchPage } from "@/components/pages/search-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/search">) {
  const { l, p } = await loc(params);
  return { ...pageMeta(l, "/search", p.search.open, p.search.noneLead), robots: { index: false, follow: true } };
}

export default async function SearchRoute({ params, searchParams }: PageProps<"/[locale]/search">) {
  const { l, p, d } = await loc(params);
  const q = String((await searchParams).q ?? "");
  return (
    <>
      <PageHead title={p.search.title} />
      <SearchPage locale={l} t={p.search} pages={staticIndex(l, d)} initial={q} />
    </>
  );
}
