"use client";
import { useEffect, useRef } from "react";

/*
  Counts up once when it enters the view. The server sends the final number, an invisible copy keeps its width,
  and assistive technology only ever reads the final number. Reduced motion: no counting.
*/
export function CountUp({ value }: { value: number }) {
  const live = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = live.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return; // already painted with its final value
    const text = el.firstChild as Text;
    let raf = 0;
    text.nodeValue = "0";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - t0) / 1600));
        text.nodeValue = String(Math.round(value * (1 - (1 - k) ** 3)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); text.nodeValue = String(value); };
  }, [value]);
  return (
    <span className="inline-grid tabular-nums" dir="ltr">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">{value}</span>
      <span aria-hidden ref={live} className="col-start-1 row-start-1" data-count>{String(value)}</span>
    </span>
  );
}
