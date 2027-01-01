/*
  HOME PAGE. Order: slider · organic picture + text · three cards · three commitments · key figures · projects · statement band ·
  film band · articles · closing band. Each section has its own shape and no picture is shown twice.
  The words and the pictures come from HOME in src/site/business.ts.
*/
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, Factory, Handshake, Leaf, MapPin, Ruler, ShieldCheck, SlidersHorizontal, Sparkles, Truck, Users, Wrench, type LucideIcon } from "lucide-react";
import { isLocale, t } from "@/i18n/config";
import { getDict } from "@/i18n";
import { HOME, FAMILIES } from "@/site/business";
import { features as on } from "@/site/brand";
import { getProof, listPosts, listProducts, listProjects, type Project } from "@/lib/content/data";
import { cover, photo } from "@/lib/content/photos";
import { routeMeta, orgLd, websiteLd } from "@/lib/content/seo";
import { JsonLd } from "@/components/pages/json-ld";
import { fmtDate } from "@/lib/content/format";
import { RevealGroup } from "@/components/sections/reveal-group";
import { LoopVideo } from "@/components/site/loop-video";
import { HeroSlider } from "@/components/sections/hero-slider";
import { ProjectCard, PostCard, SectionHeading } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/band";
import { Figures } from "@/components/sections/figures";

const ICONS: Record<string, LucideIcon> = { factory: Factory, sliders: SlidersHorizontal, wrench: Wrench, truck: Truck, shield: ShieldCheck, clock: Clock, users: Users, handshake: Handshake, map: MapPin, ruler: Ruler, leaf: Leaf, sparkles: Sparkles };
const TILES = ["bg-[var(--blue)] text-white", "bg-[var(--break)] text-[var(--on-break)]", "bg-[var(--teal)] text-white"];
const rich = (s: string) => s.split("**").map((x, i) => (i % 2 ? <strong key={i} className="font-[600] text-ink">{x}</strong> : x));

/** First photo of the project that this page has not shown yet. */
function projectPicture(p: Project, used: Set<string>) {
  const list = p.photos.map((x) => photo(x)?.src).filter((x): x is string => !!x);
  const src = list.find((x) => !used.has(x)) ?? cover(p.photos)?.src ?? null;
  if (src) used.add(src);
  return src;
}

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? routeMeta(locale, "") : {};
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale: l } = await params;
  if (!isLocale(l)) notFound();
  const d = getDict(l), ui = d.ui;
  const have = new Set(on.products ? listProducts(l).map((p) => p.family) : []);
  const cards = HOME.cards?.map((c) => ({ href: `/${l}${c.href}`, title: t(c.title, l), text: t(c.text, l), photo: c.photo }))
    ?? FAMILIES.filter((f) => have.has(f.key)).slice(0, 3).map((f) => ({ href: `/${l}/products?family=${f.key}`, title: t(f.name, l), text: t(f.text, l), photo: f.photo }));
  const projects = on.projects ? listProjects(l, 3) : [];
  const posts = on.news ? listPosts(l, undefined, 3) : [];
  const used = new Set<string>();
  for (const name of [...cards.map((c) => c.photo), ...posts.map((p) => p.cover), ...HOME.slides.map((s) => s.image)]) { const src = photo(name)?.src; if (src) used.add(src); }
  const a = HOME.about;
  return (
    <>
      <JsonLd data={[orgLd(), websiteLd(l)]} />
      <HeroSlider slides={HOME.slides.map((s) => ({ kicker: t(s.kicker, l), title: t(s.title, l), video: s.film, image: photo(s.image)?.src }))}
        cta={d.nav.quote} href={`/${l}/quote`} labels={{ prev: ui.prev, next: ui.next, slide: ui.slide, ...ui.slider }} rtl={l === "ar"} />

      <RevealGroup as="section" aria-labelledby="about-t" className="overflow-hidden bg-white pt-10 pb-6 md:pt-[42px]">
        <div className="container-x grid gap-10 lg:grid-cols-[604px_590px] lg:justify-between lg:gap-8 xl:ps-[69px] xl:pe-[54px]">
          <div data-from-left className="relative order-2 mx-auto aspect-square w-full max-w-[559px] lg:order-1 lg:mx-0">
            <div aria-hidden className="co-blob-back absolute inset-0" />
            <div className="co-blob absolute inset-0 overflow-hidden">
              <LoopVideo name={a.film} />
              <span className="sr-only">{t(a.alt, l)}</span>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <h2 id="about-t" data-reveal className="text-[clamp(24px,1.85vw,30px)] font-[600] leading-[1.4]">{t(a.title, l)}</h2>
            <div className="mt-5 grid gap-2.5 text-[16px] leading-[1.5] text-ink-2">{a.text.map((x, i) => <p key={i} data-reveal>{rich(t(x, l))}</p>)}</div>
          </div>
        </div>
      </RevealGroup>

      {cards.length > 0 && (
        <RevealGroup as="section" aria-labelledby="offer-t" className="bg-white pt-6 pb-[50px]">
          <div className="container-x">
            <SectionHeading id="offer-t">{ui.homeProducts}</SectionHeading>
            <p data-reveal className="mx-auto mt-[30px] max-w-[800px] text-center font-display text-[18px] leading-[1.7] text-ink-2 md:text-[19px]">{t(HOME.cardsLead, l) || ui.homeProductsLead}</p>
            <ul className="mt-[34px] grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((c) => (
                <li key={c.href} data-reveal>
                  <Link href={c.href} className="co-card group flex h-full flex-col items-center p-2.5 text-center">
                    <span className="relative block aspect-[392/306] w-full overflow-hidden bg-surface">{photo(c.photo) && <Image src={photo(c.photo)!.src} alt="" fill quality={90} sizes="(min-width:1024px) 600px, (min-width:640px) 75vw, 140vw" className="co-zoom object-cover" />}</span>
                    <span className="mt-8 font-sans text-[22px] font-[500] leading-[1.2] text-ink lg:mt-[50px] lg:text-[25px] rtl:leading-[1.4]">{c.title}</span>
                    <span className="mt-5 px-1 text-[16px] leading-[1.5] text-ink-2">{c.text}</span>
                    <span className="mt-auto pt-5"><span className="co-btn-m">{HOME.cards ? ui.learnMore : ui.allProducts}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </RevealGroup>
      )}

      <RevealGroup as="section" aria-label={HOME.commitments.map((s) => t(s.title, l)).join(", ")} className="co-shelf relative">
        <ul className="container-x grid gap-12 py-[30px] md:grid-cols-3 md:gap-[60px]">
          {HOME.commitments.map((s, i) => {
            const Icon = ICONS[s.icon] ?? ShieldCheck;
            return (
              <li key={i} data-reveal className="flex flex-col items-center text-center">
                <span className={`grid size-24 place-items-center ${TILES[i % 3]}`}><Icon className="size-12" strokeWidth={1.4} aria-hidden /></span>
                <h3 className="mt-6 text-[24px] font-[600] leading-[1.4]">{t(s.title, l)}</h3>
                <p className="mt-2.5 max-w-[373px] font-display text-[16px] leading-[1.7] text-ink-2">{t(s.text, l)}</p>
              </li>
            );
          })}
        </ul>
      </RevealGroup>

      <Figures locale={l} proof={getProof()} />

      {projects.length > 0 && (
        <RevealGroup as="section" aria-labelledby="proj-t" className="bg-[var(--mist)] pt-[30px] pb-[30px]">
          <div className="container-x">
            <SectionHeading id="proj-t">{ui.homeProjects}</SectionHeading>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-2.5">
              {projects.map((p) => <li key={p.slug} data-reveal><ProjectCard href={`/${l}/projects/${p.slug}`} title={p.title} src={projectPicture(p, used)} more={ui.viewProject} /></li>)}
            </ul>
          </div>
        </RevealGroup>
      )}

      <section className="bg-break px-5 py-5 text-center text-[var(--on-break)]">
        <h2 className="text-[clamp(28px,2.5vw,40px)] font-[600] leading-[1.4]">{t(HOME.statement.title, l)}</h2>
        <p className="mx-auto mt-[30px] max-w-[800px] font-display text-[17px] leading-[1.7] md:text-[19px]">{t(HOME.statement.text, l)}</p>
      </section>

      <section aria-label={t(HOME.film.alt, l)} className="mt-5 bg-[var(--navy)] text-white">
        <div className="mx-auto grid max-w-[1645px] items-center lg:grid-cols-2">
          <div className="relative aspect-video lg:aspect-auto lg:h-[442px]"><LoopVideo name={HOME.film.name} /></div>
          <p className="px-5 py-12 font-sans text-[clamp(26px,2.45vw,40px)] font-[400] leading-[1.15] lg:max-w-[640px] lg:ps-[94px] lg:pe-0 rtl:leading-[1.4]">{t(HOME.film.text, l)}</p>
        </div>
      </section>

      {posts.length > 0 && (
        <RevealGroup as="section" aria-labelledby="news-t" className="bg-[var(--mist)] pt-5 pb-2.5">
          <div className="container-x">
            <SectionHeading id="news-t">{ui.news}</SectionHeading>
            <ul className="mt-[30px] grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => <li key={p.slug} data-reveal><PostCard href={`/${l}/news/${p.slug}`} title={p.title} meta={fmtDate(p.date, l)} src={photo(p.cover)?.src ?? null} more={ui.read} /></li>)}
            </ul>
          </div>
        </RevealGroup>
      )}

      <CtaBand title={d.pages.common.closeTitle} lead={d.pages.common.closeLead} quote={d.pages.common.quote} quoteHref={`/${l}/quote`} contact={ui.contactUs} contactHref={`/${l}/contact`} />
    </>
  );
}
