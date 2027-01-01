"use client";
import { useId, useRef, useState } from "react";
import { FileUp, FileText, X } from "lucide-react";
import { FieldError, type FormsDict } from "./core";
import { cn } from "@/lib/utils";

const MAX = 10 * 1024 * 1024;
// keep in step with EXT in app/api/leads/route.ts. No .heic: phones then hand over a JPEG by themselves
const OK = /\.(pdf|png|jpe?g|webp|docx?|xlsx)$/i;

/** Drag-and-drop file field with a read progress bar; the file itself is sent with the form. */
export function FileDrop({ t, file, onFile }: { t: FormsDict; file: File | null; onFile: (f: File | null) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();
  const [progress, setProgress] = useState(0);

  const take = (f?: File) => {
    if (!f) return;
    if (f.size > MAX) { setError(t.errors.file); return; }
    if (!OK.test(f.name)) { setError(t.errors.fileType); return; }
    setError(undefined);
    // read locally to show real progress before the upload
    const r = new FileReader();
    r.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    r.onload = () => { setProgress(100); onFile(f); };
    setProgress(1);
    r.readAsArrayBuffer(f);
  };
  const kb = file ? (file.size < 1024 * 1024 ? `${Math.round(file.size / 1024)} KB` : `${(file.size / 1048576).toFixed(1)} MB`) : "";

  return (
    <div className="field" data-file-drop>
      <span className="text-[14px] font-semibold" id={`${id}-l`}>{t.attachment} <span className="font-normal text-ink-3">({t.optional})</span></span>
      {file ? (
        <div className="pop-in flex items-center gap-3 rounded-[var(--radius-md)] bg-surface px-4 min-h-14">
          <FileText className="size-5 text-ink-2 shrink-0" strokeWidth={1.75} aria-hidden />
          <span className="flex-1 truncate text-[17px]">{file.name}</span>
          <span className="num text-[14px] text-ink-3">{kb}</span>
          <button type="button" onClick={() => { onFile(null); setProgress(0); }} className="size-11 grid place-items-center text-ink-2 hover:text-ink" aria-label={t.attachmentRemove}>
            <X className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      ) : (
        <label htmlFor={id}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
          className={cn("relative flex flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed min-h-[112px] px-4 text-center cursor-pointer transition-[background-color,border-color,transform] duration-200",
            over ? "border-ink bg-surface scale-[1.01]" : "border-line hover:border-ink-3")}>
          <FileUp className={cn("size-6 text-ink-2 transition-transform duration-200", over && "-translate-y-0.5")} strokeWidth={1.75} aria-hidden />
          <span className="text-[17px] font-semibold">{t.attachmentDrop}</span>
          <span className="text-[14px] text-ink-3 max-w-[52ch]">{t.attachmentHint}</span>
          {progress > 0 && progress < 100 && (
            <span className="absolute inset-x-4 bottom-2 h-1 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <span className="block h-full bg-ink origin-left rtl:origin-right transition-transform duration-150" style={{ transform: `scaleX(${progress / 100})` }} />
            </span>
          )}
          <input ref={input} id={id} type="file" className="sr-only" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xlsx" onChange={(e) => take(e.target.files?.[0])} />
        </label>
      )}
      <FieldError id={`${id}-e`} error={error} />
    </div>
  );
}
