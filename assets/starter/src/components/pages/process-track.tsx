import { Reveal } from "./reveal";

/** Process as a horizontal track whose rail draws across, each stop lighting up (vertical on phones). Not numbered cards. */
export function ProcessTrack({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <Reveal kind="line" className="relative" data-process>
      <div aria-hidden className="absolute md:inset-x-0 md:top-[7px] md:h-[2px] start-[7px] top-2 bottom-2 w-[2px] md:w-auto md:bottom-auto bg-line">
        <div className="rail-fill absolute inset-0 bg-ink" />
      </div>
      <ol className="relative grid gap-8 md:gap-6 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]" style={{ "--n": steps.length } as React.CSSProperties}>
        {steps.map((s, i) => (
          <li key={s.title} className="ps-10 md:ps-0 relative" style={{ transitionDelay: `${i * 220}ms` }}>
            <span aria-hidden className="stop-dot absolute start-0 top-0 md:static block size-[15px] rounded-full bg-bg ring-2 ring-ink" style={{ transitionDelay: `${300 + i * 220}ms` }} />
            <h3 className="md:mt-6 font-display font-[680] text-[21px] leading-tight">{s.title}</h3>
            <p className="mt-2 text-[17px] text-ink-2 max-w-[30ch]">{s.text}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
