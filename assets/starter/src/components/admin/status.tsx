import { CircleDot, Phone, FileText, CircleCheck, CircleX, Clock, Sparkle } from "lucide-react";
import type { Attention } from "./types";

/* One icon and one colour per status, the same on the board, in the list and in the panel. The word is always next to it. */
export const STATUS_LOOK: Record<string, { icon: typeof Phone; text: string; soft: string }> = {
  new: { icon: CircleDot, text: "text-blue", soft: "bg-blue-soft" },
  contacted: { icon: Phone, text: "text-teal", soft: "bg-teal-soft" },
  quoted: { icon: FileText, text: "text-navy", soft: "bg-surface" },
  won: { icon: CircleCheck, text: "text-ok", soft: "bg-ok-soft" },
  lost: { icon: CircleX, text: "text-ink-3", soft: "bg-surface" },
};
export function StatusIcon({ status, size = 16 }: { status: string; size?: number }) {
  const s = STATUS_LOOK[status] ?? STATUS_LOOK.new;
  return <s.icon size={size} strokeWidth={2} className={`shrink-0 ${s.text}`} aria-hidden="true" />;
}

export function AttentionTag({ a }: { a: NonNullable<Attention> }) {
  return a.tone === "new"
    ? <span className="tag bg-break text-on-break font-semibold"><Sparkle size={12} strokeWidth={2.25} aria-hidden="true" />{a.label}</span>
    : <span className="tag bg-warn-soft text-warn"><Clock size={12} strokeWidth={2.25} aria-hidden="true" />{a.label}</span>;
}
