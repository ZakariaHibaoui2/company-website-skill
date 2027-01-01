"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
  Subtle reveal for the corporate sections: every [data-reveal] child fades up 46px as it enters,
  per batch, one after the other (130 ms). [data-clip] children open with a clip-path wipe
  from the bottom instead (photos). Visible without JS; reduced motion = no movement.
*/
export function RevealGroup({ children, className, as: Tag = "div", ...rest }: { children: React.ReactNode; className?: string; as?: "div" | "section" } & React.HTMLAttributes<HTMLElement>) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root.current);
        if (items.length) {
          gsap.set(items, { opacity: 0, y: 46 });
          ScrollTrigger.batch(items, {
            start: "top 88%",
            once: true,
            onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: (i) => Math.min(i, 5) * 0.13, overwrite: true }),
          });
        }
        const side = document.documentElement.dir === "rtl" ? 1 : -1;
        gsap.utils.toArray<HTMLElement>("[data-from-left]", root.current).forEach((el) =>
          gsap.fromTo(el, { opacity: 0, x: side * Math.min(innerWidth * 0.36, 560) }, { opacity: 1, x: 0, duration: 2, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
        );
        const clips = gsap.utils.toArray<HTMLElement>("[data-clip]", root.current);
        clips.forEach((el) =>
          gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
        );
      });
    },
    { scope: root },
  );
  const T = Tag as "div";
  return (
    <T ref={root as React.RefObject<HTMLDivElement>} className={className} {...rest}>
      {children}
    </T>
  );
}
