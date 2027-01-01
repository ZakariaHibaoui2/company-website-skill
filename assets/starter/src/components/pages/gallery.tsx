"use client";
import Image from "next/image";
import { useRef, useState, ViewTransition } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Photo } from "@/lib/content/photos";
import { cn } from "@/lib/utils";

/**
 * Product/project gallery: main image + thumbnails. Arrow keys, swipe, and buttons.
 * The first image carries the view-transition name so it receives the morph from the catalogue card.
 */
export function Gallery({ photos, alt, alts, vtName, labels, ratio = "4/3", fallback }: {
  photos: Photo[]; alt: string; /** one description per photo, same order */ alts?: string[]; vtName?: string; labels: { prev: string; next: string; photo: string }; ratio?: string; fallback?: React.ReactNode;
}) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = photos.length;
  const go = (d: number) => { if (n < 2) return; setDir(d); setI((x) => (x + d + n) % n); };
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";

  const main = (
    <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-surface select-none touch-pan-y" style={{ aspectRatio: ratio }}
      onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = start.current; start.current = null; if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
      }}>
      {n ? photos.map((p, k) => (
        <Image quality={90} key={p.name} src={p.src} alt={k === i ? (alts?.[k] ?? alt) : ""} fill priority={k === 0} sizes="(min-width:1024px) 58vw, 100vw"
          className={cn("object-cover transition-[opacity,transform] duration-300 ease-[var(--ease-out)]", k === i ? "opacity-100 scale-100" : "opacity-0 scale-[1.02]")}
          style={k === i ? undefined : { transform: `translateX(${dir * 2}%) scale(1.02)` }}
          aria-hidden={k !== i} />
      )) : fallback}
      {n > 1 && (
        <p className="absolute bottom-3 end-3 rounded-[var(--radius-sm)] bg-ink/70 text-bg px-2 py-1 text-[14px] num" aria-live="polite">
          {labels.photo.replace("{i}", String(i + 1)).replace("{n}", String(n))}
        </p>
      )}
    </div>
  );

  return (
    <div data-gallery onKeyDown={(e) => {
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    }}>
      {vtName ? <ViewTransition name={vtName} share="morph" default="none">{main}</ViewTransition> : main}
      {n > 1 && (
        <div className="mt-3 flex items-center gap-2">
          <button type="button" onClick={() => go(-1)} className="size-11 shrink-0 grid place-items-center rounded-[var(--radius-md)] bg-surface [@media(hover:hover)]:hover:bg-[color-mix(in_oklch,var(--surface),var(--ink)_8%)] active:scale-[0.97] transition-[transform,background-color] duration-150" aria-label={labels.prev}>
            <ChevronLeft className="size-5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden />
          </button>
          <ul className="flex gap-2 overflow-x-auto no-scrollbar flex-1 py-1 px-1">
            {photos.map((p, k) => (
              <li key={p.name}>
                <button type="button" onClick={() => { setDir(k > i ? 1 : -1); setI(k); }} aria-current={k === i ? "true" : undefined}
                  aria-label={labels.photo.replace("{i}", String(k + 1)).replace("{n}", String(n))}
                  className={cn("relative block h-14 w-[76px] overflow-hidden rounded-[var(--radius-sm)] transition-[opacity,transform] duration-150", k === i ? "opacity-100 -translate-y-0.5" : "opacity-45 hover:opacity-100")}>
                  <Image quality={90} src={p.small} alt="" fill sizes="76px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => go(1)} className="size-11 shrink-0 grid place-items-center rounded-[var(--radius-md)] bg-surface [@media(hover:hover)]:hover:bg-[color-mix(in_oklch,var(--surface),var(--ink)_8%)] active:scale-[0.97] transition-[transform,background-color] duration-150" aria-label={labels.next}>
            <ChevronRight className="size-5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

