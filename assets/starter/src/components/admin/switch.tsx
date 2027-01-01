"use client";

export function Switch({ checked, onChange, label, hint, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; id: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <label htmlFor={id} className="pt-0.5 select-none">
        <span className="block text-[14px] font-medium">{label}</span>
        {hint && <span className="block text-[13px] text-ink-2">{hint}</span>}
      </label>
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 after:absolute after:-inset-2.5 after:content-[''] ${checked ? "bg-teal" : "bg-control"}`}>
        <span className={`absolute top-[3px] start-[3px] size-[18px] rounded-full bg-white transition-transform duration-150 ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}
