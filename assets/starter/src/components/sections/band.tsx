import "./sections.css";
import Link from "next/link";
import type { ReactNode } from "react";
import type { FilmName } from "@/site/media";
import { LoopVideo } from "@/components/site/loop-video";
import { BandPause } from "./band-pause";

export type Crumb = { name: string; href?: string };

/*
  Page opening: a full-width brand band with the page title centred; lead and actions follow on white, centred.
  film = a quiet silent loop behind the title, under a navy to teal tint (title contrast stays above 4.5:1 on any frame).
  crumbs = one line under the title: Catalogue / family / model.
*/
export function PageBand({ title, lead, film, crumbs, crumbsLabel, children }: { title: string; lead?: string; film?: FilmName; crumbs?: Crumb[]; crumbsLabel?: string; children?: ReactNode }) {
  return (
    <header data-page-hero>
      <div className={`co-band relative isolate grid place-items-center overflow-hidden px-5 py-8 text-center ${film ? "min-h-[150px] md:min-h-[230px]" : "min-h-[130px] md:min-h-[185px]"}`} data-band-film={film}>
        {film && (
          <>
            <LoopVideo name={film} band className="-z-10" />
            <div aria-hidden className="co-band-tint absolute inset-0 -z-10" />
            <BandPause />
          </>
        )}
        <div className="co-rise">
          <h1 className="text-[clamp(28px,3.1vw,50px)] font-[600] leading-[1.3] text-white">{title}</h1>
          {crumbs && (
            <nav aria-label={crumbsLabel} className="mt-2">
              <ol className="flex flex-wrap items-center justify-center text-[15px] text-white">
                {crumbs.map((c, i) => (
                  <li key={c.name} className="flex items-center">
                    {i > 0 && <span aria-hidden className="px-2.5 opacity-60">/</span>}
                    {c.href ? <Link href={c.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{c.name}</Link> : <span aria-current="page"><bdi>{c.name}</bdi></span>}
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </div>
      </div>
      {(lead || children) && (
        <div className="container-x grid justify-items-center gap-6 pt-10 text-center md:pt-12">
          {lead && <p className="max-w-[800px] font-display text-[17px] leading-[1.7] text-ink-2 md:text-[19px]">{lead}</p>}
          {children && <div className="flex flex-wrap justify-center gap-3">{children}</div>}
        </div>
      )}
    </header>
  );
}

/** French sets a space before ? ! : ; which must never start a line. */
const tie = (s: string) => s.replace(/ ([?!:;])/g, "\u00a0$1");

/* Last block of the pages: brand band, two lines of text, two wide buttons. */
export function CtaBand({ title, lead, quote, quoteHref, contact, contactHref }: { title: string; lead: string; quote: string; quoteHref: string; contact: string; contactHref: string }) {
  return (
    <section data-close className="co-band px-5 pt-[65px] pb-[67px] text-center text-white">
      <h2 className="text-[clamp(28px,2.5vw,40px)] font-[600] leading-[1.4]">{tie(title)}</h2>
      <p className="mx-auto max-w-[600px] font-display text-[18px] leading-[1.4] text-white md:text-[20px]">{tie(lead)}</p>
      <div className="mt-[42px] flex flex-wrap justify-center gap-5 md:gap-[30px]">
        <Link href={quoteHref} className="btn co-btn-white co-btn-xl">{quote}</Link>
        <Link href={contactHref} className="btn co-btn-line co-btn-xl">{contact}</Link>
      </div>
    </section>
  );
}
