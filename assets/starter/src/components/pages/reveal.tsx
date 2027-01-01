"use client";
import "./pages.css";
import { useLayoutEffect, useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from "react";

type Kind = "clip" | "mask" | "rise" | "line";

/**
 * Scroll reveal with a different behaviour per section type.
 * Server HTML is fully visible; only elements still below the fold after mount are set to "pending".
 */
export function Reveal<T extends ElementType = "div">({ as, kind, children, className, ...rest }: { as?: T; kind: Kind; children: ReactNode; className?: string } & Omit<ComponentPropsWithoutRef<T>, "children">) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.92) {
      // first load: already painted, leave it. After a page change: bring it in with the page, item by item.
      if (document.documentElement.dataset.nav !== "1") return;
      el.dataset.reveal = "pending";
      const t = setTimeout(() => { el.dataset.reveal = "in"; }, 180);
      return () => clearTimeout(t);
    }
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { el.dataset.reveal = "in"; io.disconnect(); }
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = (as ?? "div") as ElementType;
  return <Tag ref={ref} data-kind={kind} className={className} {...rest}>{children}</Tag>;
}

/** Display heading revealed line by line through a mask. Pass lines explicitly for control. */
export function MaskTitle({ lines, as = "h2", className }: { lines: string[]; as?: "h1" | "h2" | "h3"; className?: string }) {
  return (
    <Reveal as={as} kind="mask" className={className}>
      {lines.map((l, i) => (
        <span key={i} className="mask-line"><span>{l}</span></span>
      ))}
    </Reveal>
  );
}
