"use client";
import { useRef } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { _ } from "@/site/text/staff";

/* Plain confirmation. The safe choice has the focus; the other one says exactly what it does. */
export function Confirm({ open, onOpenChange, title, text, confirmLabel, cancelLabel = _("Annuler"), danger, onConfirm }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; text: string; confirmLabel: string; cancelLabel?: string; danger?: boolean; onConfirm: () => void;
}) {
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="scrim !z-[55]" forceRender />
        <AlertDialog.Popup initialFocus={cancel} className="dialog top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(440px,calc(100vw-32px))] p-6" data-confirm>
          <AlertDialog.Title className="text-[18px] [overflow-wrap:anywhere]">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-ink-2">{text}</AlertDialog.Description>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialog.Close ref={cancel} className="btn btn-ghost">{cancelLabel}</AlertDialog.Close>
            <button type="button" className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={() => { onOpenChange(false); onConfirm(); }} data-confirm-ok>{confirmLabel}</button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
