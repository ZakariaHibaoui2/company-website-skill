import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n";
import { Reveal } from "@/components/pages/reveal";

/* Solutions and services: white cards with picture, centred title, text and one button. */
export function CardGrid({ items, locale }: { items: { href: string; title: string; lead: string; src: string | null }[]; locale: Locale }) {
  const cols = items.length === 4 ? "lg:[&>li]:w-[calc(25%-16.5px)]" : "lg:[&>li]:w-[calc(33.333%-14.7px)]";
  return (
    <section className="container-x pt-10 pb-16 md:pt-14">
      <Reveal kind="rise" as="ul" className={`flex flex-wrap justify-center gap-[22px] ${cols}`}>
        {items.map((x) => (
          <li key={x.href} className="w-full sm:w-[calc(50%-11px)]">
            <Link href={x.href} className="co-card group flex h-full flex-col items-center p-2.5 text-center">
              <span className="relative block aspect-[392/290] w-full overflow-hidden bg-surface">
                {x.src && <Image src={x.src} alt="" fill quality={90} sizes="(min-width:1024px) 640px, (min-width:640px) 75vw, 140vw" className="co-zoom object-cover" />}
              </span>
              <span className="mt-7 px-2 font-sans text-[clamp(20px,1.4vw,23px)] font-[500] leading-[1.25] text-ink">{x.title}</span>
              <span className="mt-4 px-2 text-[16px] leading-[1.55] text-ink-2">{x.lead}</span>
              <span className="mt-auto pt-5 pb-1"><span className="co-btn-m">{getDict(locale).ui.learnMore}</span></span>
            </Link>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
