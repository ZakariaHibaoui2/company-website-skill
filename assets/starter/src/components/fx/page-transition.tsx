"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/*
  One transition for every page, at every depth. The old page stays exactly where it was while the new one dissolves in
  over it, rising a few pixels: no blank frame, no flash between two dark pages, and the bar, the WhatsApp button and the
  cookie card never move (they carry their own view-transition names, see globals.css "page transitions").
  Product photos and names still morph from the catalogue into the product page. Keyed by path because a Next template
  only remounts for its own segment (/services to /services/installation would not animate otherwise).
*/
export function PageTransition({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <ViewTransition key={path} enter="page-in" exit="page-out" default="none">
      <div className="page-sheet bg-bg">{children}</div>
    </ViewTransition>
  );
}
