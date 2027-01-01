"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LoopVideo, setFilmsPaused, useFilmsPaused } from "@/components/site/loop-video";
import type { FilmName } from "@/site/media";
import { FilmPause } from "./film-pause";

export type HeroSlide = { kicker: string; title: string; video?: FilmName; image?: string; pos?: string };
const EVERY = 5000;

/*
  Full-screen hero slider: picture or film, a small line, a large line, one white button; square arrows on the edges and
  short bars at the bottom. Timing: 5 s per slide, 750 ms sideways travel, then each line rises in
  1.25 s (0 / 500 / 1000 ms). It keeps advancing under the mouse and waits only for keyboard focus, a
  hidden tab or a pause: the pause control appears on keyboard focus, and Escape or Space pause from inside the slider
  (Space keeps its normal job on buttons). Swipe works; with reduced motion it does not advance by itself.
*/
export function HeroSlider({ slides, cta, href, labels, rtl }: { slides: HeroSlide[]; cta: string; href: string; labels: { prev: string; next: string; slide: string; pause: string; play: string; paused: string }; rtl: boolean }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const paused = useFilmsPaused();
  const hold = useRef(false);
  const x0 = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((k: number) => { const t = (k + n) % n; setSeen((s) => new Set(s).add(t)); setI(t); }, [n]);

  useEffect(() => {
    const id = setTimeout(() => setSeen((s) => new Set(s).add((i + 1) % n)), 2500); // fetch the next slide ahead of time
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => clearTimeout(id);
    if (paused) return () => clearTimeout(id);
    const t = setInterval(() => { if (!hold.current && !document.hidden) go(i + 1); }, EVERY);
    return () => { clearInterval(t); clearTimeout(id); };
  }, [i, go, n, paused]);

  const dir = rtl ? -1 : 1;
  return (
    <section data-hero-dark aria-roledescription="carousel" aria-label={slides[0].title}
      className="relative -mt-[var(--header-h)] h-[100svh] min-h-[560px] overflow-hidden bg-[#05070d] text-white"
      onFocus={(e) => { hold.current = (e.target as HTMLElement).matches(":focus-visible"); }} onBlur={() => { hold.current = false; }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setFilmsPaused(true);
        else if (e.key === " " && !(e.target as HTMLElement).closest("button")) { e.preventDefault(); setFilmsPaused(!paused); }
      }}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (x0.current == null) return; const d = (e.changedTouches[0].clientX - x0.current) * dir; x0.current = null; if (Math.abs(d) > 45) go(d < 0 ? i + 1 : i - 1); }}>
      <FilmPause labels={labels} className="top-[calc(var(--header-h)+12px)] ms-4" />
      {slides.map((s, k) => {
        // shortest way round, so the last slide leaves to one side while the first comes in from the other
        let off = k - i; if (off > n / 2) off -= n; if (off < -n / 2) off += n;
        const on = off === 0;
        return (
          <div key={k} role="group" aria-roledescription="slide" aria-label={`${labels.slide} ${k + 1}/${n}`} aria-hidden={!on} inert={!on} data-on={on || undefined}
            className="co-slide absolute inset-0" style={{ transform: `translate3d(${off * 100 * dir}%,0,0)`, visibility: Math.abs(off) > 1 ? "hidden" : undefined }}>
            {seen.has(k) && (s.video
              ? <LoopVideo name={s.video} full priority={k === 0} />
              : s.image && <Image src={s.image} alt="" fill priority={k === 0} quality={90} sizes="100vw" className="object-cover" style={{ objectPosition: s.pos }} />)}
            <div aria-hidden className="co-slide-shade absolute inset-0" />
            <div className="container-x relative flex h-full flex-col items-start justify-center">
              <div className="co-slide-text w-full md:px-[30px]">
                <p className="font-sans text-[clamp(18px,2.1vw,34px)] font-[500] leading-[1.3]">{s.kicker}</p>
                {k === 0
                  ? <h1 className="mt-5 max-w-[900px] font-sans text-[clamp(34px,3.7vw,60px)] font-[700] leading-[1.25] [text-wrap:balance] md:mt-8">{s.title}</h1>
                  : <p className="mt-5 max-w-[900px] font-sans text-[clamp(34px,3.7vw,60px)] font-[700] leading-[1.25] [text-wrap:balance] md:mt-8">{s.title}</p>}
                <Link href={href} className="btn btn-primary mt-7 md:mt-8">{cta}</Link>
              </div>
            </div>
          </div>
        );
      })}
      <button type="button" aria-label={labels.prev} onClick={() => go(i - 1)} className="co-arrow start-0"><ChevronLeft className="size-8 rtl:-scale-x-100" strokeWidth={2.5} aria-hidden /></button>
      <button type="button" aria-label={labels.next} onClick={() => go(i + 1)} className="co-arrow end-0"><ChevronRight className="size-8 rtl:-scale-x-100" strokeWidth={2.5} aria-hidden /></button>
      <div className="absolute inset-x-0 bottom-[34px] flex justify-center">
        {slides.map((_, k) => (
          <button key={k} type="button" aria-label={`${labels.slide} ${k + 1}`} aria-current={k === i} onClick={() => go(k)} className="group grid h-7 w-[42px] place-items-center">
            <span className="relative h-1 w-10 overflow-hidden bg-white/35 transition-colors duration-300 group-hover:bg-white/60">{k === i && <span key={`${i}${paused}`} className="co-bar absolute inset-0 bg-break" style={paused ? { animation: "none" } : undefined} />}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
