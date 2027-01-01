import type { ReactNode } from "react";

/** Nothing to show: say why in one line, then offer the way out. */
export const EmptyState = ({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) => (
  <div className="mx-auto grid max-w-[560px] justify-items-center gap-3 rounded-[var(--radius-lg)] bg-surface px-6 py-14 text-center">
    <p className="font-display text-[clamp(21px,2vw,26px)] font-[600] leading-[1.3]">{title}</p>
    {lead && <p className="text-[17px] text-ink-2">{lead}</p>}
    {children}
  </div>
);
