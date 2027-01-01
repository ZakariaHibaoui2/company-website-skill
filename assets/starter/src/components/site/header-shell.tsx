"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/*
  The bar. Transparent with white text while it sits on the home slider at the very top; solid white everywhere else.
  Desktop: 100px tall, sticks at 70px: the sticky offset hides its top 30px, so nothing below ever moves.
*/
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [overlay, setOverlay] = useState(path.split("/").filter(Boolean).length < 2);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setOverlay(!!document.querySelector("[data-hero-dark]") && y < 30);
        setScrolled(y > 30);
      });
    };
    check();
    const t = setTimeout(check, 120); // after a page change has mounted the new page
    addEventListener("scroll", check, { passive: true });
    return () => { clearTimeout(t); cancelAnimationFrame(raf); removeEventListener("scroll", check); };
  }, [path]);
  return (
    <header data-overlay={overlay} data-scrolled={scrolled} className="site-bar sticky z-50 h-[var(--header-h)]">
      <div className="site-bar-in h-full">{children}</div>
    </header>
  );
}
