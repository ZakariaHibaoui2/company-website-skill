"use client";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/* Back to top: takes over the corner from the WhatsApp button while the footer is on screen. */
export function ToTop({ label }: { label: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = document.querySelector("footer");
    if (!f) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "0px 0px -60px 0px" });
    io.observe(f);
    return () => io.disconnect();
  }, []);
  return (
    <button type="button" aria-label={label} tabIndex={on ? 0 : -1} data-on={on || undefined}
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
      className="invisible fixed bottom-3 end-3 z-40 grid size-11 translate-x-[60px] rtl:-translate-x-[60px] place-items-center rounded-[3px] bg-break text-[var(--on-break)] opacity-0 transition-[opacity,transform,visibility,background-color] duration-[400ms] ease-[var(--ease-out)] hover:bg-white data-[on]:visible data-[on]:translate-x-0 data-[on]:opacity-100">
      <ArrowUp className="size-5" strokeWidth={2.5} aria-hidden />
    </button>
  );
}
