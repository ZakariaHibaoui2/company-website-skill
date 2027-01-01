"use client";
import { useMemo, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Images, X, Upload, Check, ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "./spinner";
import { _ } from "@/site/text/staff";

export type LibPhoto = { name: string; group: string; width: number; height: number };
const GROUPS: Record<string, string> = { upload: _("Ajoutées"), sample: _("Exemples") };
const groupLabel = (g: string) => GROUPS[g] ?? g.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

export function PhotoPicker({ value, onChange, multiple, library: initial, label, id }: {
  value: string[]; onChange: (v: string[]) => void; multiple: boolean; library: LibPhoto[]; label: string; id: string;
}) {
  const [library, setLibrary] = useState(initial);
  const [group, setGroup] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const shown = useMemo(() => (group ? library.filter((p) => p.group === group) : library), [library, group]);
  const groups = useMemo(() => [...new Set(library.map((p) => p.group))], [library]);

  const toggle = (name: string) => {
    if (!multiple) return onChange(value[0] === name ? [] : [name]);
    onChange(value.includes(name) ? value.filter((n) => n !== name) : [...value, name]);
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const added: string[] = [];
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", f);
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd }).catch(() => null);
      const d = (await r?.json().catch(() => null)) as { ok?: boolean; photo?: LibPhoto; error?: string } | null;
      if (d?.ok && d.photo) { setLibrary((l) => [d.photo!, ...l]); added.push(d.photo.name); }
      else toast.error(_("« {0} » n'a pas été ajoutée", f.name), { description: d?.error ?? _("Erreur réseau, réessayez.") });
    }
    if (added.length) onChange(multiple ? [...value, ...added] : [added[0]]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const tool = "grid place-items-center size-8 max-md:size-11 text-ink hover:bg-surface disabled:opacity-35";
  return (
    <div className="grid gap-3" data-photo-picker={id} role="group" aria-label={label}>
      {value.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(148px,1fr))] gap-3">
          {value.map((n, i) => (
            <li key={n} className="rounded-md overflow-hidden shadow-[0_0_0_1px_var(--line)]">
              <span className="block aspect-[4/3] bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/photos/${n}-800.webp`} alt={_("Photo {0}", i + 1)} width={160} height={120} className="size-full object-cover" />
              </span>
              <span className="flex items-center ps-2.5 text-[12.5px] text-ink-2 bg-raised">
                <span className="me-auto">{multiple ? (i === 0 ? _("Principale") : i + 1) : _("Couverture")}</span>
                {multiple && value.length > 1 && <>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={_("Avancer la photo {0}", i + 1)} title={_("Avancer")} className={tool}><ArrowLeft size={15} strokeWidth={1.9} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={_("Reculer la photo {0}", i + 1)} title={_("Reculer")} className={tool}><ArrowRight size={15} strokeWidth={1.9} /></button>
                </>}
                <button type="button" onClick={() => toggle(n)} aria-label={_("Retirer la photo {0}", i + 1)} title={_("Retirer")} className={tool}><X size={15} strokeWidth={1.9} /></button>
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="text-ink-2">{_("Aucune photo choisie.")}</p>}
      <div className="flex flex-wrap gap-2">
        <Dialog.Root>
          <Dialog.Trigger id={id} className="btn btn-ghost"><Images size={16} strokeWidth={1.75} aria-hidden="true" /> {multiple ? _("Choisir dans la photothèque") : value.length ? _("Changer de photo") : _("Choisir une photo")}</Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="scrim" />
            <Dialog.Popup className="dialog inset-x-3 inset-y-[4dvh] md:inset-x-[max(8vw,calc(50vw-560px))] flex flex-col" data-photo-library>
              <div className="flex flex-wrap items-center gap-3 px-4 md:px-5 py-3 border-b">
                <Dialog.Title className="text-[18px] me-auto">{_("Photothèque")}</Dialog.Title>
                <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label={_("Dossier")} className="input !w-auto">
                  <option value="">{_("Toutes ({0})", library.length)}</option>
                  {groups.map((g) => <option key={g} value={g}>{groupLabel(g)}</option>)}
                </select>
                <Dialog.Close className="btn btn-primary">{_("Terminé")}{multiple && value.length ? ` (${value.length})` : ""}</Dialog.Close>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 md:p-5">
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                  {shown.map((p) => {
                    const on = value.includes(p.name);
                    return (
                      <li key={p.name}>
                        <button type="button" onClick={() => toggle(p.name)} aria-pressed={on} title={p.name}
                          className={`relative block w-full aspect-[4/3] rounded-md overflow-hidden bg-surface ${on ? "shadow-[0_0_0_3px_var(--blue)]" : "hover:shadow-[0_0_0_2px_var(--control)]"}`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/photos/${p.name}-800.webp`} alt={`${groupLabel(p.group)}, ${p.name.split("--").pop()}`} width={200} height={150} loading="lazy" className="size-full object-cover" />
                          {on && <span className="absolute end-1.5 top-1.5 grid place-items-center size-7 rounded-full bg-blue text-white"><Check size={16} strokeWidth={2.5} aria-hidden="true" /></span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
        <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="btn btn-ghost">
          {uploading ? <><Spinner />{" "}{_("Envoi…")}</> : <><Upload size={16} strokeWidth={1.75} aria-hidden="true" />{" "}{_("Importer une photo")}</>}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} hidden onChange={(e) => upload(e.target.files)} />
      </div>
    </div>
  );
}
