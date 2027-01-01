"use client";
import { memo, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Menu } from "@base-ui/react/menu";
import { Ellipsis, Eye, Paperclip } from "lucide-react";
import type { Flash, LastChange, Lead } from "./types";
import { KIND_LABEL, STATUSES, age, attention, fullDate, figureLabel, leadNeed, leadTitle, shortName } from "./types";
import { Avatar } from "./avatars";
import { AttentionTag, StatusIcon } from "./status";
import { _ } from "@/site/text/staff";

type Props = {
  lead: Lead;
  flash?: Flash;
  last?: LastChange;
  viewers: string[];
  canDrag: boolean;
  onOpen: (id: number) => void;
  onMove: (id: number, status: string) => void;
  onDragState: (id: number | null, x?: number, y?: number) => void;
  onDropAt: (id: number, x: number, y: number) => void;
  now: number;
};

export const LeadCard = memo(function LeadCard({ lead, flash, last, viewers, canDrag, onOpen, onMove, onDragState, onDropAt, now }: Props) {
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const title = leadTitle(lead);
  const need = leadNeed(lead);
  const figure = figureLabel(lead.figure);
  const place = [lead.name ? lead.company : null, lead.city].filter(Boolean).join(", ");
  const att = attention(lead, now);
  return (
    <motion.li
      layout={reduce ? false : "position"}
      layoutId={reduce ? undefined : `lead-${lead.id}`}
      initial={flash?.kind === "created" && !reduce ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      drag={canDrag}
      dragSnapToOrigin
      dragElastic={0.1}
      dragMomentum={false}
      whileDrag={{ zIndex: 50, boxShadow: "0 14px 32px rgb(var(--navy-rgb) / 0.28)", cursor: "grabbing" }}
      onDragStart={() => { dragged.current = true; onDragState(lead.id); }}
      onDrag={(_, info) => onDragState(lead.id, info.point.x - window.scrollX, info.point.y - window.scrollY)}
      onDragEnd={(_, info) => {
        onDragState(null);
        onDropAt(lead.id, info.point.x - window.scrollX, info.point.y - window.scrollY);
        window.setTimeout(() => { dragged.current = false; }, 0);
      }}
      data-lead-card={lead.id}
      data-status={lead.status}
      className={`card relative list-none select-none ${canDrag ? "touch-none cursor-grab" : ""}`}
    >
      <button type="button" onClick={() => { if (!dragged.current) onOpen(lead.id); }} aria-describedby="board-keys"
        className="block w-full min-w-0 text-start px-3 py-2.5 rounded-lg hover:shadow-[inset_0_0_0_1px_var(--control)]">
        <span className="flex items-center gap-1.5 text-[12px] text-ink-2 pe-8 min-h-5">
          <span className="font-medium">{KIND_LABEL[lead.kind] ?? lead.kind}</span>
          {lead.attachment && <><Paperclip size={12} strokeWidth={2} aria-hidden="true" /><span className="sr-only">{_(", avec pièce jointe")}</span></>}
          <span className="ms-auto num whitespace-nowrap" title={_("Reçue le {0}", fullDate(lead.created_at))} suppressHydrationWarning><span className="sr-only">{_(", reçue il y a")}{" "}</span>{age(lead.created_at, now)}</span>
        </span>
        <span className="mt-0.5 font-semibold text-[14.5px] leading-snug [overflow-wrap:anywhere] line-clamp-2">{title}</span>
        {place && <span className="block text-[13px] text-ink-2 truncate">{place}</span>}
        {(figure || need) && (
          <span className="mt-1.5 text-[13px] leading-snug line-clamp-2 [overflow-wrap:anywhere]">
            {figure && <span className="num font-semibold me-1.5">{figure}</span>}
            {need && <span className="text-ink-2">{need}</span>}
          </span>
        )}
        {att && <span className="mt-2 block"><AttentionTag a={att} /></span>}
        <span className="mt-2 flex items-center gap-2 min-h-[22px] min-w-0 text-[12px] text-ink-2">
          {lead.assignee && <Avatar name={lead.assignee} size={22} />}
          {viewers.length > 0 ? (
            <span className="inline-flex items-center gap-1 min-w-0"><Eye size={13} strokeWidth={2} className="shrink-0" aria-hidden="true" /><span className="truncate">{viewers.map(shortName).join(", ")} {viewers.length > 1 ? _("consultent") : _("consulte")}</span></span>
          ) : last ? (
            <span className="truncate" title={_("Modifié par {0}, {1}", last.actor, fullDate(last.ts))} suppressHydrationWarning>{_("modifié par {0}, {1}", shortName(last.actor), age(last.ts, now))}</span>
          ) : !lead.assignee ? <span>{_("Non assignée")}</span> : <span className="truncate">{shortName(lead.assignee)}</span>}
        </span>
      </button>
      <Menu.Root>
        <Menu.Trigger aria-label={_("Actions pour {0}", title)} onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-1 end-1 grid place-items-center size-8 max-md:size-11 max-md:top-0 max-md:end-0 rounded-md text-ink-2 hover:text-ink hover:bg-surface data-[popup-open]:bg-surface">
          <Ellipsis size={17} strokeWidth={2} />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-[70] outline-none">
            <Menu.Popup className="pop min-w-[204px]">
              <Menu.Group>
                <Menu.GroupLabel className="px-3 pt-1.5 pb-1 text-[12px] text-ink-2">{_("Changer le statut")}</Menu.GroupLabel>
                {STATUSES.filter((s) => s.id !== lead.status).map((s) => (
                  <Menu.Item key={s.id} onClick={() => onMove(lead.id, s.id)} data-move-to={s.id} className="pop-item"><StatusIcon status={s.id} /> {s.one}</Menu.Item>
                ))}
              </Menu.Group>
              <Menu.Separator className="my-1 h-px bg-line" />
              <Menu.Item onClick={() => onOpen(lead.id)} className="pop-item">{_("Ouvrir la fiche")}</Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {flash && <span key={flash.ts} className="adm-flash" aria-hidden="true" />}
    </motion.li>
  );
});
