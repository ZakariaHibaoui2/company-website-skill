"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/*
  Navigation progress line: a 2px green line under the header grows while the next page loads
  (instant feedback on every internal link click), then completes and fades when the URL changes.
*/
export function NavProgress() {
  const path = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      document.documentElement.dataset.nav = "1"; // pages opened from a link play their entrance
      setState("loading");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  useEffect(() => {
    setState((s) => (s === "loading" ? "done" : s));
    const t = setTimeout(() => setState("idle"), 450);
    return () => clearTimeout(t);
  }, [path]);
  if (state === "idle") return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[var(--bar-h)] z-[60] h-[2px]">
      <div className="h-full origin-left rtl:origin-right bg-break"
        style={{
          transform: state === "loading" ? "scaleX(0.8)" : "scaleX(1)",
          opacity: state === "done" ? 0 : 1,
          transition: state === "loading" ? "transform 2.4s cubic-bezier(0.1, 0.6, 0.2, 1)" : "transform 200ms ease-out, opacity 300ms 150ms ease-out",
        }} />
    </div>
  );
}
