import fs from "node:fs";
import path from "node:path";
import { FileDown, FileText } from "lucide-react";
import { loc } from "@/lib/content/page";
import { routeMeta, trail } from "@/lib/content/seo";
import { listProducts } from "@/lib/content/data";
import { features } from "@/site/brand";
import { BANDS } from "@/site/media";
import { H2, PageHead, Placeholder } from "@/components/pages/blocks";
import { JsonLd } from "@/components/pages/json-ld";
import { Reveal } from "@/components/pages/reveal";

export const dynamic = "force-dynamic";
/** Put the general catalogue at this path in public/. A file that does not exist is announced as "coming soon", never linked. */
const CATALOGUE = "/downloads/catalogue.pdf";

const size = (pub: string, l: string) => {
  try {
    const b = fs.statSync(path.join(process.cwd(), "public", pub)).size;
    const [mb, kb] = l === "fr" ? ["Mo", "Ko"] : ["MB", "KB"];
    return b > 1048576 ? `${(b / 1048576).toFixed(1)} ${mb}` : `${Math.max(1, Math.round(b / 1024))} ${kb}`;
  } catch { return null; }
};

export async function generateMetadata({ params }: PageProps<"/[locale]/downloads">) {
  const { l } = await loc(params, "downloads");
  return routeMeta(l, "/downloads");
}

export default async function DownloadsPage({ params }: PageProps<"/[locale]/downloads">) {
  const { l, p } = await loc(params, "downloads");
  const d = p.downloads;
  const catSize = size(CATALOGUE, l);
  const sheets = features.products ? listProducts(l).map((x) => ({ x, s: x.datasheet ? size(x.datasheet, l) : null })) : [];
  return (
    <div data-downloads>
      <JsonLd data={trail(l, p.common.home, [d.title, "/downloads"])} />
      <PageHead title={d.title} lead={d.lead} film={BANDS.downloads} />

      {/* the main document, enlarged */}
      <section className="container-x pt-10">
        {catSize ? (
          <a href={CATALOGUE} download data-track="download" data-track-detail="catalogue" className="group flex flex-wrap items-center gap-6 rounded-[var(--radius-lg)] bg-surface p-6 md:p-8 transition-transform duration-200 active:scale-[0.99]">
            <FileText className="size-10 text-ink-2" strokeWidth={1.75} aria-hidden />
            <span className="flex-1 min-w-[200px]">
              <span className={`block ${H2}`}>{d.catalogue}</span>
              <span className="mt-2 block text-[14px] text-ink-3 num">PDF · {catSize}</span>
            </span>
            <FileDown className="size-7 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-y-1" strokeWidth={1.75} aria-hidden />
          </a>
        ) : <p className="text-center text-ink-2">{d.catalogue}: {d.soon}</p>}
      </section>

      {sheets.length > 0 && (
        <section className="container-x mt-16 md:mt-20">
          <h2 className={H2}>{d.datasheets}</h2>
          <Reveal kind="rise" as="ul" className="mt-8 grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[repeat(2,minmax(0,1fr))] gap-x-6 gap-y-2">
            {sheets.map(({ x, s }) => (
              <li key={x.slug} className="rounded-[var(--radius-md)] bg-surface px-5">
                {s && x.datasheet ? (
                  <a href={x.datasheet} download data-track="download" data-track-detail={x.slug} className="group flex items-center gap-4 py-4 min-h-14">
                    <span className="font-semibold num w-[96px] shrink-0"><bdi>{x.name}</bdi></span>
                    <span className="min-w-0 flex-1 text-[17px] text-ink-2 truncate">{x.title}</span>
                    <span className="text-[14px] text-ink-3 num">{s}</span>
                    <FileDown className="size-5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-y-0.5" strokeWidth={1.75} aria-hidden />
                  </a>
                ) : (
                  <div className="flex items-center gap-4 py-4 min-h-14 text-ink-3">
                    <span className="font-semibold num w-[96px] shrink-0"><bdi>{x.name}</bdi></span>
                    <span className="min-w-0 flex-1 text-[17px] truncate">{x.title}</span>
                    <span className="text-[14px]">{d.onRequest}</span>
                  </div>
                )}
              </li>
            ))}
          </Reveal>
        </section>
      )}

      <section className="container-x mt-16 md:mt-20 pb-16 md:pb-24">
        <h2 className={H2}>{d.company}</h2>
        <p className="mt-5 text-ink-2">{d.soon} <Placeholder>{p.common.placeholder}</Placeholder></p>
      </section>
    </div>
  );
}
