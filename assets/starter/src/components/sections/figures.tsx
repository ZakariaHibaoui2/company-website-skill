import "./sections.css";
import type { ReactNode } from "react";
import { t, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n";
import { fill, plural } from "@/lib/content/format";
import type { Proof } from "@/lib/content/data";
import { HOME } from "@/site/business";
import { RevealGroup } from "./reveal-group";
import { CountUp } from "./count-up";

/** Key figures on the brand colour. Only what somebody can prove: HOME.figures names its sources, the projects are counted from the site. */
export function Figures({ locale, proof }: { locale: Locale; proof: Proof }) {
  const ui = getDict(locale).ui;
  const items: { key: string; value: ReactNode; unit?: string; label: string }[] = [
    ...HOME.figures.map((f, i) => ({ key: `f${i}`, value: <>{f.prefix && `${t(f.prefix, locale)} `}<CountUp value={f.value} /></>, unit: f.unit && t(f.unit, locale), label: t(f.label, locale) })),
    ...(proof.projects > 0 ? [{ key: "projects", value: <CountUp value={proof.projects} />, label: [plural(locale, proof.projects, ui.projects), proof.cities > 0 && fill(plural(locale, proof.cities, ui.cities), { n: proof.cities })].filter(Boolean).join(" ") }] : []),
  ].slice(0, 4);
  if (items.length < 2) return null;   // one lonely number proves little: the band waits for a second one
  const cols = ["", "", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4"][items.length];
  return (
    <RevealGroup as="section" aria-labelledby="fig-t" className="bg-[var(--navy)] text-white" data-figures>
      <h2 id="fig-t" className="sr-only">{ui.figures}</h2>
      <dl className={`co-figures container-x grid py-4 sm:grid-cols-2 lg:py-[46px] ${cols}`}>
        {items.map((x) => (
          <div key={x.key} className="px-2 py-6 sm:px-8 lg:py-1">
            <div data-reveal className="flex flex-col">
              <dt className="order-2 mt-3 max-w-[270px] text-[15px] leading-[1.5] text-white/80">{x.label}</dt>
              <dd className="order-1 whitespace-nowrap font-display text-[clamp(38px,3.3vw,54px)] font-[600] leading-[1.1]">
                {x.value}{x.unit && <span className="ms-2 text-[0.42em] font-[500]">{x.unit}</span>}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </RevealGroup>
  );
}
