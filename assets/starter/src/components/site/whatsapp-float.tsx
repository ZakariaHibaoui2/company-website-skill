"use client";

import { useEffect, useState } from "react";
import { brand } from "@/site/brand";

/* Floating WhatsApp action. It steps aside (fade + scale to 0.9) while the footer is on screen, so it never
   sits on the footer's contact lines or wordmark; the footer carries the same contacts. */
export function WhatsAppFloat({ label }: { label: string }) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const f = document.querySelector("footer");
    if (!f) return;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: "0px 0px -40px 0px" });
    io.observe(f);
    return () => io.disconnect();
  }, []);
  if (!brand.whatsapp) return null;
  return (
    <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener" aria-label={label} data-track="whatsapp"
      aria-hidden={away || undefined} tabIndex={away ? -1 : undefined} data-away={away || undefined}
      className="vt-whatsapp fixed z-40 bottom-[calc(20px+env(safe-area-inset-bottom))] end-5 size-14 rounded-full grid place-items-center bg-[#25D366] text-white shadow-[0_8px_24px_-6px_rgb(0_0_0/0.35)] transition-[transform,opacity,visibility] duration-300 ease-[var(--ease-out)] active:scale-[0.97] [@media(hover:hover)]:hover:-translate-y-0.5 data-[away]:invisible data-[away]:opacity-0 data-[away]:scale-90">
      <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.24-1.37A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1.82.83-3.03-.2-.31a8.2 8.2 0 1 1 6.95 3.85Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.17.25-.64.8-.78.96-.14.17-.29.19-.54.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.04 0 1.2.88 2.37 1 2.53.12.17 1.73 2.64 4.2 3.7 1.56.68 2.17.73 2.95.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.17-.47-.29Z"/></svg>
    </a>
  );
}
