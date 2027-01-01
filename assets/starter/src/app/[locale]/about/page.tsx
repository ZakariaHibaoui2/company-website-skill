import { loc } from "@/lib/content/page";
import { routeMeta, trail, orgLd } from "@/lib/content/seo";
import { t } from "@/i18n/config";
import { ABOUT } from "@/site/business";
import { BANDS } from "@/site/media";
import { photo, photoAlt } from "@/lib/content/photos";
import { Close, Figure, H2, PageHead, Placeholder } from "@/components/pages/blocks";
import { JsonLd } from "@/components/pages/json-ld";
import { Reveal } from "@/components/pages/reveal";
import { LoopVideo } from "@/components/site/loop-video";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">) {
  const { l } = await loc(params);
  return routeMeta(l, "/about");
}

/** Story beside a film, three values each with the picture that proves it, a real quote, a partner, certificates and team. */
export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { l, p } = await loc(params);
  const a = p.about, { quote, partner } = ABOUT;
  const small = "font-display font-[700] text-[28px] leading-[1.2]";
  return (
    <>
      <JsonLd data={[orgLd(), trail(l, p.common.home, [a.title, "/about"])]} />
      <PageHead title={a.title} lead={a.lead} film={BANDS.about} />

      <section className="container-x py-[clamp(64px,8vw,120px)] grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
        <Reveal kind="rise">
          <h2 className={H2}>{a.story}</h2>
          <p className="mt-5 text-[17px] md:text-[21px] leading-[1.6] max-w-[60ch]">{t(ABOUT.story, l)} {ABOUT.storyMissing && <Placeholder>{t(ABOUT.storyMissing, l)}</Placeholder>}</p>
        </Reveal>
        <div className="relative aspect-video overflow-hidden bg-surface"><LoopVideo name={ABOUT.film} /></div>
      </section>

      <section className="section-grey py-[clamp(64px,8vw,120px)]">
        <div className="container-x">
          <h2 className={`${H2} text-center`}>{a.values}</h2>
          <ul className="mt-10 md:mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {ABOUT.values.map((v, i) => (
              <li key={i}>
                {photo(v.photo) && <Figure p={photo(v.photo)!} alt={photoAlt(v.photo, l)} ratio="4/3" sizes="(min-width:768px) 30vw, 100vw" />}
                <Reveal kind="rise" className="mt-5">
                  <h3 className="font-display font-[700] text-[21px] md:text-[28px] leading-[1.2]">{t(v.title, l)}</h3>
                  <p className="mt-3 text-[17px] leading-[1.6] text-ink-2 max-w-[40ch]">{t(v.text, l)}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {quote && (
        <section className="container-x py-[clamp(64px,8vw,120px)] grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 items-center">
          {photo(quote.photo) && <Figure p={photo(quote.photo)!} alt={quote.name} ratio="16/10" sizes="(min-width:1024px) 46vw, 100vw" />}
          <Reveal kind="rise" as="figure">
            <blockquote className="font-display font-[600] text-[21px] md:text-[28px] leading-[1.35]">“{t(quote.text, l)}”</blockquote>
            <figcaption className="mt-5 text-[17px] text-ink-2"><span className="font-semibold text-ink">{quote.name}</span>, {t(quote.role, l)}{quote.context && <span className="block mt-1 text-[14px]">{t(quote.context, l)}</span>}</figcaption>
          </Reveal>
        </section>
      )}

      {partner && (
        <section className="section-grey py-[clamp(64px,8vw,120px)]">
          <div className="container-x grid gap-10 md:grid-cols-2 md:gap-16 items-center">
            {photo(partner.photo) && <Figure p={photo(partner.photo)!} alt={t(partner.alt, l)} ratio="4/3" sizes="(min-width:768px) 46vw, 100vw" />}
            <Reveal kind="rise">
              <h2 className={H2}>{a.partners}</h2>
              <p className="mt-5 font-display font-[700] text-[40px] leading-none text-blue">{partner.name}</p>
              <p className="mt-4 text-[17px] text-ink-2 max-w-[44ch]">{t(partner.text, l)}</p>
            </Reveal>
          </div>
        </section>
      )}

      <section className="container-x py-[clamp(64px,8vw,120px)] grid gap-12 md:grid-cols-2">
        {([[a.certs, a.certsLead], [a.team, a.teamLead]] as const).map(([title, lead]) => (
          <Reveal key={title} kind="rise">
            <h2 className={small}>{title}</h2>
            <p className="mt-4 text-[17px] text-ink-2 max-w-[44ch]">{lead} <Placeholder>{p.common.placeholder}</Placeholder></p>
          </Reveal>
        ))}
      </section>
      <Close flush locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
