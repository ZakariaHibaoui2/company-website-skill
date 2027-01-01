import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { figureText, type Project } from "@/lib/content/data";
import { cover } from "@/lib/content/photos";
import { Reveal } from "./reveal";

/** Projects as documentary rows: photo, then facts (city, size). Alternating sides. */
export function ProjectList({ projects, locale, labels, sectorName }: {
  projects: Project[]; locale: Locale; labels: { city: string; installed: string }; sectorName: (s: string) => string;
}) {
  return (
    <ul className="grid gap-16 md:gap-24" data-projects>
      {projects.map((pr, i) => {
        const ph = cover(pr.photos);
        return (
          <li key={pr.slug}>
            <Link href={`/${locale}/projects/${pr.slug}`} className="group grid gap-6 lg:grid-cols-12 lg:gap-12 items-end">
              <Reveal kind="clip" className={`relative aspect-[3/2] overflow-hidden rounded-[var(--radius-lg)] bg-surface w-full max-w-[640px] lg:max-w-none lg:col-span-6 ${i % 2 ? "lg:order-2 lg:col-start-7" : ""}`}>
                {ph && <Image quality={90} src={ph.src} alt={pr.title} fill sizes="(min-width:1024px) 44vw, (min-width:700px) 640px, 100vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] [@media(hover:hover)]:group-hover:scale-[1.02]" />}
              </Reveal>
              <div className={`lg:col-span-6 ${i % 2 ? "lg:order-1" : ""}`}>
                <h3 className="font-display font-[700] text-[clamp(28px,2.8vw,40px)] leading-[1.02] group-hover:underline underline-offset-[6px] decoration-2 [text-wrap:balance]">{pr.title}</h3>
                <p className="mt-2 text-[17px] text-ink-2">{sectorName(pr.sector)}</p>
                <dl className="mt-5 flex gap-10 num">
                  <div><dt className="text-[14px] text-ink-3">{labels.city}</dt><dd className="text-[17px] font-semibold">{pr.city}</dd></div>
                  {pr.figure ? <div><dt className="text-[14px] text-ink-3">{labels.installed}</dt><dd className="text-[17px] font-semibold"><bdi>{figureText(pr.figure, locale)}</bdi></dd></div> : null}
                </dl>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
