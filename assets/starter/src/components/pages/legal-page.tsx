import { defaultLocale, t, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n";
import { LEGAL } from "@/site/legal";
import { brand } from "@/site/brand";
import { fmtDate, fill } from "@/lib/content/format";
import { slugify } from "@/lib/content/markdown";
import { PageBand } from "@/components/sections/band";
import { ConsentSettingsButton } from "./cookie-consent";

/** Legal page set like an article: summary first, contents, anchors, updated date. */
export function LegalPage({ doc, l, p }: { doc: keyof typeof LEGAL; l: Locale; p: Dict["pages"] }) {
  const d = LEGAL[doc];
  const id = (h: (typeof d.sections)[number]["h"]) => slugify(t(h, defaultLocale));
  return (
    <>
    <PageBand title={t(d.title, l)} />
    <article className="container-x pt-10 md:pt-16 pb-16 md:pb-24 grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-16" data-legal>
      <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] self-start order-2 lg:order-1">
        <h2 className="text-[14px] font-semibold text-ink-2">{p.legal.contents}</h2>
        <ul className="mt-2 grid">
          {d.sections.map((s) => <li key={id(s.h)}><a href={`#${id(s.h)}`} className="block py-2 text-[17px] text-ink-2 hover:text-ink">{t(s.h, l)}</a></li>)}
        </ul>
      </aside>
      <div className="order-1 lg:order-2 max-w-[68ch]">
        <p className="mt-3 text-[14px] text-ink-3 num">{fill(p.legal.updated, { date: fmtDate(brand.legalUpdated, l) })}</p>
        <div className="mt-8 rounded-[var(--radius-lg)] bg-surface p-6">
          <p className="text-[14px] font-semibold text-ink-2">{p.legal.summary}</p>
          <p className="mt-1 text-[21px]">{t(d.summary, l)}</p>
          {doc === "cookies" && <div className="mt-4"><ConsentSettingsButton label={p.consent.customise} /></div>}
        </div>
        <div className="prose-site mt-10">
          {d.sections.map((s) => (
            <section key={id(s.h)}>
              <h2 id={id(s.h)}>{t(s.h, l)}</h2>
              <p>{t(s.body, l)}</p>
            </section>
          ))}
        </div>
      </div>
    </article>
    </>
  );
}
