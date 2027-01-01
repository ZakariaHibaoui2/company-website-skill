"use client";
/*
  The company's films as SELF-HOSTED loops: only the picture, no player and no buttons. Files in public/video, listed in
  src/site/media.ts, made by scripts/media (crossfaded cuts, and the end dissolves back into the start, so no restart shows).
  Paused off-screen and in hidden tabs; with reduced motion or Save-Data only the poster is shown.
*/
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FILMS, type FilmInfo, type FilmName } from "@/site/media";

const info = (name: FilmName): FilmInfo => FILMS[name];
const AV1_TYPE = 'video/mp4; codecs="av01.0.12M.10"';
let av1: Promise<boolean> | undefined;
/** AV1 only where the machine decodes 4K smoothly and cheaply; elsewhere H.264 stays the better choice. */
const goodAv1 = () => (av1 ??= navigator.mediaCapabilities?.decodingInfo({ type: "file", video: { contentType: AV1_TYPE, width: 3840, height: 2160, bitrate: 7_000_000, framerate: 30 } })
  .then((r) => r.supported && r.smooth && r.powerEfficient, () => false) ?? Promise.resolve(false));

/* One pause switch for every film of the site (WCAG 2.2.2), flipped by the keyboard controls; kept for the visit. */
const KEY = "site-films-paused";
const subs = new Set<() => void>();
const readPaused = () => { try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; } };
export function setFilmsPaused(v: boolean) {
  try { sessionStorage.setItem(KEY, v ? "1" : "0"); } catch { /* private mode */ }
  subs.forEach((f) => f());
}
export const useFilmsPaused = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, readPaused, () => false);

type Placement = "frame" | "full" | "band";
/**
 * The poster is always there; the film is added on top only when it is needed and fades in on its first frame.
 * full = full-screen slide (the slider decides when to mount it): large or dense screens get the 4K file.
 * band = strip behind a page title: its own small wide file, and only the poster on phones.
 * Otherwise the film is mounted when its frame comes within 300 px of the viewport.
 */
export function LoopVideo({ name, full = false, band = false, priority = false, className = "" }: { name: FilmName; full?: boolean; band?: boolean; priority?: boolean; className?: string }) {
  const place: Placement = full ? "full" : band ? "band" : "frame";
  const box = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState(false);
  const [useAv1, setUseAv1] = useState(false);

  useEffect(() => {
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (place === "band" && matchMedia("(max-width: 639px)").matches) return;
    if (place === "full") {
      let live = true;
      (info(name).av1 ? goodAv1() : Promise.resolve(false)).then((ok) => { if (live) { setUseAv1(ok); setFilm(true); } });
      return () => { live = false; };
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setFilm(true); io.disconnect(); } }, { rootMargin: "300px 0px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [place, name]);

  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden bg-[#0b0d12] ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/video/${band && info(name).band ? "band-" : ""}${name}-poster.jpg`} alt="" decoding="async" loading={place === "frame" ? "lazy" : undefined} fetchPriority={priority ? "high" : undefined}
        className="absolute inset-0 size-full object-cover" />
      {film && <Film name={name} place={place} av1={useAv1} />}
    </div>
  );
}

function Film({ name, place, av1 }: { name: FilmName; place: Placement; av1: boolean }) {
  const vid = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const paused = useFilmsPaused();

  useEffect(() => {
    const v = vid.current!;
    let visible = false;
    const sync = () => { if (visible && !document.hidden && !paused) v.play().catch(() => {}); else v.pause(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.02 });
    io.observe(v);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [paused]);

  const src = (size: number | string) => `/video/${name}-${size}.mp4`;
  return (
    <video ref={vid} className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} muted loop playsInline
      preload={place === "full" ? "auto" : "metadata"} onPlaying={() => setOn(true)} disablePictureInPicture disableRemotePlayback controls={false} tabIndex={-1}>
      {place === "band" ? (
        <source src={info(name).band ? `/video/band-${name}-1080.mp4` : src(720)} type="video/mp4" />
      ) : (
        <>
          <source src={src(720)} type="video/mp4" media="(max-width: 900px)" />
          {av1 && <source src={src("2160.av1")} type={AV1_TYPE} media="(min-width: 1800px), (min-width: 1100px) and (min-resolution: 1.25dppx)" />}
          {place === "full" && info(name).uhd && <source src={src(2160)} type="video/mp4" media="(min-width: 1800px), (min-width: 1100px) and (min-resolution: 1.25dppx)" />}
          <source src={src(1080)} type="video/mp4" />
        </>
      )}
    </video>
  );
}
