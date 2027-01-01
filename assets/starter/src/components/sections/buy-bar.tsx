"use client";
import "./sections.css";
import { useEffect, useState, type ReactNode } from "react";

/*
  Phones: quote, call and WhatsApp stay at hand once the main buttons of the product have scrolled away.
  It leaves as soon as the closing band or the footer arrives, so it never covers them; the cookie card goes first (CSS).
*/
export function BuyBar({ label, children }: { label: string; children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const main = document.querySelector("[data-buy-main]");
    const ends = document.querySelectorAll("[data-close], footer");
    if (!main) return;
    const seen = new Set<Element>();
    let past = false;
    // the root reaches far below the screen, so "not intersecting" can only mean "scrolled past", even after a jump
    const top = new IntersectionObserver(([e]) => { past = !e.isIntersecting; setOn(past && !seen.size); }, { rootMargin: "0px 0px 100000px 0px" });
    const end = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
      setOn(past && !seen.size);
    });
    top.observe(main); ends.forEach((x) => end.observe(x));
    return () => { top.disconnect(); end.disconnect(); };
  }, []);
  return <div role="group" aria-label={label} data-on={on || undefined} inert={!on} className="co-buybar"><div className="flex gap-2">{children}</div></div>;
}
