import Link from "next/link";
import { t, type Locale } from "@/i18n/config";
import { AREAS } from "@/site/business";
import { features } from "@/site/brand";
import { Reveal } from "./reveal";

/** Areas served: the city pages as a list over contour lines. */
export function Zones({ locale, title, lead }: { locale: Locale; title: string; lead: string }) {
  if (!features.areas || !AREAS.length) return null;
  return (
    <section className="relative overflow-hidden bg-surface" data-zones>
      <Contours />
      <div className="relative container-x py-20 md:py-28 grid gap-10 md:grid-cols-[1fr_1.3fr]">
        <Reveal kind="rise">
          <h2 className="font-display font-[700] text-[clamp(28px,2.8vw,40px)] leading-[1.15]">{title}</h2>
          <p className="mt-4 text-[17px] text-ink-2 max-w-[42ch]">{lead}</p>
        </Reveal>
        {/* cities grouped by spacing, no rules between them */}
        <Reveal kind="rise" as="ul" className="grid grid-cols-2 gap-x-8 gap-y-1">
          {AREAS.map((c) => (
            <li key={c.slug}>
              <Link href={`/${locale}/areas/${c.slug}`} className="flex items-baseline justify-between gap-3 py-3 group">
                <span className="font-display font-[680] text-[21px] [@media(hover:hover)]:group-hover:underline underline-offset-4">{t(c.name, locale)}</span>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/** Topographic contour lines, generated once (deterministic). */
export function Contours({ className = "" }: { className?: string }) {
  const rings = Array.from({ length: 14 }, (_, i) => {
    const r = 40 + i * 38;
    const pts = Array.from({ length: 48 }, (_, k) => {
      const a = (k / 48) * Math.PI * 2;
      const wob = 1 + 0.12 * Math.sin(a * 3 + i * 0.7) + 0.07 * Math.cos(a * 5 - i);
      return `${(980 + Math.cos(a) * r * wob * 1.4).toFixed(1)},${(260 + Math.sin(a) * r * wob).toFixed(1)}`;
    });
    return <polygon key={i} points={pts.join(" ")} />;
  });
  return (
    <svg aria-hidden viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 size-full text-ink-3 opacity-[0.18] ${className}`} fill="none" stroke="currentColor" strokeWidth="1">
      {rings}
    </svg>
  );
}
