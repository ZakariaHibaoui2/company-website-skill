"use client";
import "../pages/pages.css";
import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { usePathname } from "next/navigation";
import { CircleAlert, Loader2, RotateCcw, MessageCircle } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n";
import { brand } from "@/site/brand";
import { track } from "@/components/pages/track";
import { toast } from "./toast";
import { cn } from "@/lib/utils";

export type Kind = "quote" | "callback" | "contact" | "support" | "newsletter";
export type FormsDict = Dict["forms"];

/* ---------- validation ---------- */
export type Rule = "required" | "email" | "phone" | "figure";
export type Rules = Record<string, Rule[]>;
const digits = (v: string) => v.replace(/\D/g, "");
export function check(value: string, rules: Rule[] = []): keyof FormsDict["errors"] | null {
  const v = value.trim();
  if (rules.includes("required") && !v) return "required";
  if (!v) return null;
  if (rules.includes("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "email";
  if (rules.includes("phone") && digits(v).length < 8) return "phone";
  if (rules.includes("figure") && !/^\d+([.,]\d+)?$/.test(v)) return "figure";
  return null;
}

type Status = "idle" | "submitting" | "success";
type ReqError = "network" | "rate" | "server" | null;

/**
 * Shared engine: validates on blur (never per keystroke), Enter submits (native form),
 * disables + spinner while sending, per-field and per-request errors with retry, keeps input on failure.
 */
export function useLeadForm({ kind, locale, t, rules, formRef }: { kind: Kind; locale: Locale; t: FormsDict; rules: Rules; formRef: RefObject<HTMLFormElement | null> }) {
  const path = usePathname();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reqError, setReqError] = useState<ReqError>(null);
  const [result, setResult] = useState<{ id?: number; data: Record<string, string> } | null>(null);
  const [startedAt, setStartedAt] = useState("0");
  useEffect(() => setStartedAt(String(Date.now())), []);

  const msg = (k: string) => (t.errors as Record<string, string>)[k] ?? k;

  const onBlur = useCallback((e: React.FocusEvent<HTMLFormElement>) => {
    const el = e.target as unknown as HTMLInputElement;
    if (!el.name || !rules[el.name]) return;
    const err = check(el.value, rules[el.name]);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[el.name] = msg(err); else delete next[el.name];
      return next;
    });
  }, [rules]); // eslint-disable-line react-hooks/exhaustive-deps

  /** clear a field's error as soon as it becomes valid (no new errors while typing) */
  const onInput = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    const el = e.target as unknown as HTMLInputElement;
    if (!el.name || !errors[el.name]) return;
    if (!check(el.value, rules[el.name])) setErrors((p) => { const n = { ...p }; delete n[el.name]; return n; });
  }, [errors, rules]);

  const validateAll = (fd: FormData, only?: string[]) => {
    const next: Record<string, string> = {};
    for (const [name, r] of Object.entries(rules)) {
      if (only && !only.includes(name)) continue;
      const err = check(String(fd.get(name) ?? ""), r);
      if (err) next[name] = msg(err);
    }
    return next;
  };

  /** validate only some fields (multi-step); returns true when valid and focuses the first error */
  const validateFields = (names: string[]) => {
    const form = formRef.current; if (!form) return true;
    const next = validateAll(new FormData(form), names);
    setErrors((p) => { const n = { ...p }; names.forEach((k) => delete n[k]); return { ...n, ...next }; });
    const first = Object.keys(next)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    return !first;
  };

  const send = async (extra?: Record<string, string | Blob | null | undefined>) => {
    const form = formRef.current; if (!form || status === "submitting") return;
    const fd = new FormData(form);
    for (const [k, v] of Object.entries(extra ?? {})) { fd.delete(k); if (v != null && v !== "") fd.set(k, v); }
    const next = validateAll(fd);
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { (form.elements.namedItem(first) as HTMLElement | null)?.focus(); return; }
    fd.set("kind", kind); fd.set("locale", locale); fd.set("source", path); fd.set("t", startedAt);
    setStatus("submitting"); setReqError(null);
    await post(fd, false);
  };

  const post = async (fd: FormData, retried: boolean): Promise<void> => {
    try {
      const res = await fetch("/api/leads", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        const data: Record<string, string> = {};
        fd.forEach((v, k) => { if (typeof v === "string" && v && !["hp", "t", "kind", "locale", "source"].includes(k)) data[k] = v; });
        setResult({ id: json.id, data });
        setStatus("success");
        track("form_submit", kind);
        return;
      }
      if (res.status === 400 && json.errors?.form === "spam" && !retried) {
        // submitted faster than the anti-bot delay (autofill, very fast typist): wait and resend once
        await new Promise((r) => setTimeout(r, 2600));
        return post(fd, true);
      }
      if (res.status === 400 && json.errors) {
        const fe: Record<string, string> = {};
        for (const [k, v] of Object.entries(json.errors as Record<string, string>)) {
          const field = k === "form" || k === "kind" ? "" : k;
          const text = (t.errors as Record<string, string>)[v] ?? json.messages?.[v]?.[locale] ?? msg(v);
          if (field) fe[field] = text;
        }
        if (!Object.keys(fe).length) { setReqError("server"); setStatus("idle"); return; }
        setErrors(fe); setStatus("idle");
        toast("error", t.errors.fix);
        return;
      }
      setReqError(res.status === 429 ? "rate" : "server"); setStatus("idle");
    } catch {
      setReqError("network"); setStatus("idle");
    }
  };

  const reset = () => { formRef.current?.reset(); setResult(null); setStatus("idle"); setErrors({}); setStartedAt(String(Date.now())); };

  return { errors, status, reqError, result, onBlur, onInput, send, reset, validateFields, startedAt };
}

/* ---------- pieces ---------- */
export function Hidden({ startedAt }: { startedAt: string }) {
  return (
    <>
      {/* honeypot: invisible to people, filled by bots */}
      <div aria-hidden className="absolute -start-[9999px] w-px h-px overflow-hidden">
        <label>Website<input type="text" name="hp" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>
      <input type="hidden" name="t" value={startedAt} />
    </>
  );
}

type FieldProps = { label: string; name: string; error?: string; hint?: string; optional?: string; className?: string; children?: ReactNode };
export function Field({ label, name, error, hint, optional, className, children, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const desc = [hint && !error && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("field", className)}>
      <label htmlFor={id}>{label}{optional && <span className="font-normal text-ink-3"> ({optional})</span>}</label>
      {children ?? <input id={id} name={name} className="input" aria-invalid={!!error || undefined} aria-describedby={desc} {...input} />}
      {hint && !error && <p id={`${id}-h`} className="text-[14px] text-ink-3">{hint}</p>}
      <FieldError id={`${id}-e`} error={error} />
    </div>
  );
}

export function TextArea({ label, name, error, hint, optional, className, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const desc = [hint && !error && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("field", className)}>
      <label htmlFor={id}>{label}{optional && <span className="font-normal text-ink-3"> ({optional})</span>}</label>
      <textarea id={id} name={name} className="input" aria-invalid={!!error || undefined} aria-describedby={desc} {...rest} />
      {hint && !error && <p id={`${id}-h`} className="text-[14px] text-ink-3">{hint}</p>}
      <FieldError id={`${id}-e`} error={error} />
    </div>
  );
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return <p id={id} className="field-error flex items-center gap-1.5 pop-in" role="alert"><CircleAlert className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />{error}</p>;
}

/** Segmented choice built on native radios (keyboard + forms for free). */
export function Choice({ name, label, options, defaultValue, error }: { name: string; label: string; options: { value: string; label: string }[]; defaultValue?: string; error?: string }) {
  return (
    <fieldset className="field">
      <legend className="text-[14px] font-semibold mb-1.5">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="radio" name={name} value={o.value} defaultChecked={defaultValue === o.value} className="peer sr-only" />
            <span className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] px-4 text-[17px] bg-surface transition-[background-color,color] duration-150 peer-checked:bg-ink peer-checked:text-bg peer-checked:font-semibold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-break peer-focus-visible:outline-offset-2">{o.label}</span>
          </label>
        ))}
      </div>
      <FieldError id={`${name}-e`} error={error} />
    </fieldset>
  );
}

export function SubmitButton({ busy, label, sending, className }: { busy: boolean; label: string; sending: string; className?: string }) {
  return (
    <button type="submit" disabled={busy} aria-busy={busy} className={cn("btn", "btn-primary", "min-w-[200px]", className)}>
      {busy ? <><Loader2 className="size-[18px] animate-spin" strokeWidth={1.75} aria-hidden />{sending}</> : label}
    </button>
  );
}

export function RequestError({ error, t, onRetry }: { error: ReqError; t: FormsDict; onRetry: () => void }) {
  if (!error) return null;
  return (
    <div role="alert" className="pop-in flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] bg-surface p-4 text-[17px]">
      <CircleAlert className="size-5 text-danger shrink-0" strokeWidth={1.75} aria-hidden />
      <p className="flex-1 min-w-[200px]">{t.errors[error]}</p>
      <button type="button" onClick={onRetry} className="btn btn-ghost min-h-11"><RotateCcw className="size-4" strokeWidth={1.75} aria-hidden />{t.errors.retry}</button>
    </div>
  );
}

/** Peak-end success: a drawn check, a recap, what happens next, a WhatsApp shortcut. */
export function Success({ title, lead, t, recap, id, next, onAgain, compact }: { title: string; lead: string; t: FormsDict; recap?: [string, string][]; id?: number; next?: string[]; onAgain?: () => void; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className="pop-in outline-none" data-form-success>
      <svg viewBox="0 0 56 56" className={cn("check-draw text-break", compact ? "size-12" : "size-16")} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="28" cy="28" r="25" />
        <path d="M17 29l7.5 7.5L39 21" />
      </svg>
      <h3 className={cn("mt-5 font-display font-[700] leading-[1.05]", compact ? "text-[28px]" : "text-[clamp(28px,2.8vw,40px)]")}>{title}</h3>
      <p className="mt-2 text-ink-2 text-[17px]">{lead}</p>
      {(recap?.length || id) ? (
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[17px] max-w-[520px]">
          {id ? <><dt className="text-ink-3">{t.success.ref}</dt><dd className="num font-semibold">#{id}</dd></> : null}
          {recap?.map(([k, v]) => <Fragment key={k}><dt className="text-ink-3">{k}</dt><dd className="break-words">{v}</dd></Fragment>)}
        </dl>
      ) : null}
      {next && (
        <ol className="mt-6 grid gap-2 text-[17px]">
          {next.map((s, i) => <li key={i} className="flex gap-3"><span className="num text-ink-3">{i + 1}.</span>{s}</li>)}
        </ol>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        {brand.whatsapp && <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener" data-track="whatsapp" className="btn btn-ghost">
          <MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden />{t.success.whatsapp}
        </a>}
        {onAgain && <button type="button" onClick={onAgain} className="btn btn-ghost">{t.success.again}</button>}
      </div>
    </div>
  );
}
