"use client";
import { useState, useRef } from "react";
import { ArrowLeft, ArrowRight, Calculator, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { useLeadForm, type FormsDict, type Rules, Field, TextArea, Hidden, Choice, SubmitButton, RequestError, Success } from "./core";
import { Combobox } from "./combobox";
import { EstimatorBox } from "./estimator";
import { FileDrop } from "./file-drop";
import type { QuoteNeed } from "@/lib/content/quote";
import { cn } from "@/lib/utils";

const rules: Rules = { figure: ["figure"], city: ["required"], name: ["required"], phone: ["required", "phone"], email: ["email"] };
const STEP_FIELDS = [["figure"], ["city"], ["name", "phone", "email"]];

/** Detailed quote request in three short steps with a progress bar (goal gradient). */
export function QuoteForm({ city, locale, t, need, model, nextSteps }: {
  city?: string; locale: Locale; t: FormsDict; need: QuoteNeed; model?: { slug: string; name: string } | null; nextSteps: string[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const f = useLeadForm({ formRef, kind: "quote", locale, t, rules });
  const [step, setStep] = useState(0);
  const [figure, setFigure] = useState("");
  const [calc, setCalc] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [keepModel, setKeepModel] = useState(!!model);
  const N = 3;

  if (f.status === "success") {
    const d = f.result?.data ?? {};
    const recap: [string, string][] = [
      ...(d.product_slug && model ? [[t.model, model.name] as [string, string]] : []),
      ...(d.figure && need.figure ? [[need.figure.label, d.figure] as [string, string]] : []),
      ...(d.city ? [[t.city, d.city] as [string, string]] : []),
      [t.name, d.name ?? ""], [t.phone, d.phone ?? ""],
    ];
    // the end of the visit is what people remember: drawn check, recap, what happens next
    return (
      <div className="max-w-[640px]" data-quote-success>
        <Success t={t} title={t.success.quoteTitle} lead={t.success.quoteLead} id={f.result?.id} recap={recap} next={nextSteps} onAgain={() => { setStep(0); setFile(null); setFigure(""); f.reset(); }} />
      </div>
    );
  }

  const next = () => { if (f.validateFields(STEP_FIELDS[step])) setStep((s) => Math.min(N - 1, s + 1)); };

  return (
    <form ref={formRef} noValidate onBlur={f.onBlur} onInput={f.onInput} data-quote-form
      onSubmit={(e) => { e.preventDefault(); if (step < N - 1) next(); else f.send({ attachment: file }); }}
      className="max-w-[720px]">
      <Hidden startedAt={f.startedAt} />

      {/* progress: goal gradient, the bar fills as you advance */}
      <div className="mb-8" data-quote-progress>
        <div className="flex items-baseline justify-between gap-4 text-[14px]">
          <p className="font-semibold">{t.steps[step]}</p>
          <p className="text-ink-3 num">{t.step.replace("{i}", String(step + 1)).replace("{n}", String(N))}</p>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={N} aria-valuenow={step + 1}>
          <div className="h-full bg-ink origin-left rtl:origin-right transition-transform duration-500 ease-[var(--ease-out)]" style={{ transform: `scaleX(${(step + 1) / N})` }} />
        </div>
        <ol className="mt-3 hidden sm:flex gap-6 text-[14px]">
          {t.steps.map((s, i) => <li key={s} className={cn(i <= step ? "text-ink" : "text-ink-3")}>{s}</li>)}
        </ol>
      </div>

      {/* step 1: need */}
      <div hidden={step !== 0} className={cn("grid gap-6", step === 0 && "pop-in")}>
        {model && keepModel && (
          <div className="flex items-center gap-3 rounded-[var(--radius-md)] bg-surface ps-4 min-h-14">
            <span className="text-[14px] text-ink-2">{t.model}</span>
            <span className="font-display font-[700] text-[21px] flex-1" dir="ltr">{model.name}</span>
            <input type="hidden" name="product_slug" value={model.slug} />
            <button type="button" onClick={() => setKeepModel(false)} className="size-11 grid place-items-center text-ink-2 hover:text-ink" aria-label={t.attachmentRemove}><X className="size-5" strokeWidth={1.75} aria-hidden /></button>
          </div>
        )}
        {need.figure && (
          <div>
            <Field label={need.figure.label} name="figure" inputMode="decimal" value={figure} onChange={(e) => setFigure(e.target.value)} error={f.errors.figure} optional={t.optional} className="max-w-[320px]" dir="ltr" />
            {/* progressive disclosure: the estimator appears only if asked for */}
            {need.estimator && (
              <button type="button" onClick={() => setCalc((c) => !c)} aria-expanded={calc} className="mt-2 inline-flex min-h-11 items-center gap-2 text-[17px] font-semibold text-blue">
                <Calculator className="size-[18px]" strokeWidth={1.75} aria-hidden />{t.figureUnknown}
              </button>
            )}
            {need.estimator && calc && <div className="pop-in mt-3 origin-top"><EstimatorBox e={need.estimator} t={t.calc} onUse={(v) => { setFigure(String(v)); setCalc(false); }} /></div>}
          </div>
        )}
        {need.uses.length > 0 && <Choice name="usage" label={t.usage} defaultValue={need.uses[0].value} options={need.uses} />}
        <Choice name="deadline" label={t.deadline} defaultValue="month"
          options={(["asap", "month", "quarter", "later"] as const).map((k) => ({ value: k, label: t.deadlines[k] }))} />
      </div>

      {/* step 2: site */}
      <div hidden={step !== 1} className={cn("grid gap-6", step === 1 && "pop-in")}>
        <div className="grid gap-4 sm:grid-cols-2">
          {need.sectors.length > 0 && <Combobox name="sector" label={t.sector} options={need.sectors} placeholder={t.sectorSearch} empty={t.sectorNone} optional={t.optional} />}
          <Field label={t.city} name="city" defaultValue={city} autoComplete="address-level2" error={f.errors.city} required />
        </div>
        <TextArea label={t.message} name="message" rows={4} hint={t.messageHint} optional={t.optional} />
        <FileDrop t={t} file={file} onFile={setFile} />
      </div>

      {/* step 3: contact */}
      <div hidden={step !== 2} className={cn("grid gap-4 sm:grid-cols-2", step === 2 && "pop-in")}>
        <Field label={t.name} name="name" autoComplete="name" error={f.errors.name} required />
        <Field label={t.company} name="company" autoComplete="organization" optional={t.optional} />
        <Field label={t.phone} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" error={f.errors.phone} required />
        <Field label={t.email} name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" error={f.errors.email} optional={t.optional} />
      </div>

      <div className="mt-8 grid gap-4">
        <RequestError error={f.reqError} t={t} onRetry={() => f.send({ attachment: file })} />
        <div className="flex flex-wrap items-center gap-3">
          {step > 0 && (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-ghost">
              <ArrowLeft className="size-[18px] rtl:-scale-x-100" strokeWidth={1.75} aria-hidden />{t.back}
            </button>
          )}
          {step < N - 1 ? (
            <button type="submit" className="btn btn-primary group">{t.next}<ArrowRight className="size-[18px] rtl:-scale-x-100 transition-transform [@media(hover:hover)]:group-hover:translate-x-0.5 rtl:[@media(hover:hover)]:group-hover:-translate-x-0.5" strokeWidth={1.75} aria-hidden /></button>
          ) : (
            <SubmitButton busy={f.status === "submitting"} label={t.submit.quote} sending={t.sending} />
          )}
        </div>
        <p className="text-[14px] text-ink-3">{t.privacy}</p>
      </div>
    </form>
  );
}
