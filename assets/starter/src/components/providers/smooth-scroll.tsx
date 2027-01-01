"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger stays in sync.
// Smoothness pass: anchor links glide (offset under the sticky header), every page change starts at the
// top without a visible jump, and reduced motion keeps native scrolling.
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const path = usePathname();

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    const lenis = lenisRef.current?.lenis;
    lenis?.on("scroll", ScrollTrigger.update);
    return () => {
      gsap.ticker.remove(update);
      lenis?.off("scroll", ScrollTrigger.update);
    };
  }, []);

  const popped = useRef(false);
  useEffect(() => {
    const f = () => { popped.current = true; };
    addEventListener("popstate", f);
    return () => removeEventListener("popstate", f);
  }, []);

  // before paint: the incoming page is captured at its top by the page transition; measuring waits until it has played
  useLayoutEffect(() => {
    const back = popped.current; popped.current = false;
    if (!location.hash && !back) { // Back / Forward keep the place the visitor left
      ScrollTrigger.clearScrollMemory();
      window.scrollTo({ top: 0, behavior: "instant" });
      lenisRef.current?.lenis?.scrollTo(0, { immediate: true, force: true });
    }
    const t = setTimeout(() => {
      const y = window.scrollY; // refresh() can put back the previous page's cached scroll position
      ScrollTrigger.refresh();
      if (Math.abs(window.scrollY - y) > 1) {
        window.scrollTo({ top: y, behavior: "instant" });
        lenisRef.current?.lenis?.scrollTo(y, { immediate: true, force: true });
      }
    }, 620);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    // reduced motion: keep Lenis mounted (no hydration mismatch) but turn smoothing off
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => { const l = lenisRef.current?.lenis; if (l) { l.options.lerp = mq.matches ? 1 : 0.09; l.options.smoothWheel = !mq.matches; } };
    apply(); mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <ReactLenis root ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.09, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.2, anchors: { offset: -96 } }}>
      {children}
    </ReactLenis>
  );
}
