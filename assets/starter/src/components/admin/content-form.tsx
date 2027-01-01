"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, CircleAlert, ExternalLink, Trash2 } from "lucide-react";
import { SCHEMAS, slugify, validateField, type ContentType, type Field } from "@/lib/db/content-schema";
import { PhotoPicker, type LibPhoto } from "./photo-picker";
import { PublishTag } from "./content-list";
import { Confirm } from "./confirm";
import { Switch } from "./switch";
import { Spinner } from "./spinner";
import { TabBar } from "./tabs";
import { TopBar } from "./topbar";
import { useUnsaved } from "./use-unsaved";
import { dirOf, localeNames, locales, type Locale } from "@/i18n/config";
import { brand } from "@/site/brand";
import { _, staffLocale } from "@/site/text/staff";

type I18n = Partial<Record<Lang, string>>;
type Values = Record<string, unknown>;
type Lang = Locale;
/** The published languages. The first one is the base: required, and shown when a translation is missing. */
const BASE = locales[0];
const LANG_NAME: Record<Lang, string> = { fr: _("français"), en: _("anglais"), ar: _("arabe") };
const isText = (f: Field) => f.kind === "i18n" || f.kind === "i18n-md";
const NEW_TITLE: Record<ContentType, string> = { products: _("Nouveau produit"), projects: _("Nouvelle réalisation"), posts: _("Nouvel article") };
const THIS: Record<ContentType, string> = { products: _("ce produit"), projects: _("cette réalisation"), posts: _("cet article") };

function defaults(type: ContentType): Values {
  const v: Values = {};
  for (const f of SCHEMAS[type].fields) {
    if (isText(f)) v[f.key] = Object.fromEntries(locales.map((l) => [l, ""]));
    else if (f.kind === "photos") v[f.key] = [];
    else if (f.kind === "bool") v[f.key] = f.key === "published";
    else if (f.kind === "select") v[f.key] = f.options?.[0]?.value ?? "";
    else if (f.kind === "date") v[f.key] = new Date().toLocaleDateString("sv-SE");
    else v[f.key] = "";
  }
  if (type === "products") v.sample = true;
  return v;
}

export function ContentForm({ type, id, initial, photos }: { type: ContentType; id: number | null; initial: Values | null; photos: LibPhoto[] }) {
  const s = SCHEMAS[type];
  const router = useRouter();
  const [values, setValues] = useState<Values>(() => initial ?? defaults(type));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lang, setLang] = useState<Lang>(BASE);
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [live, setLive] = useState(id != null && Boolean(initial?.published));   // what the site shows now
  const [liveSlug, setLiveSlug] = useState(String(initial?.slug ?? ""));
  const [deleting, setDeleting] = useState(false);
  const slugTouched = useRef(!!initial);
  const form = useRef<HTMLFormElement>(null);
  const guard = useUnsaved(dirty);
  const groups = useMemo(() => [...new Set(s.fields.map((f) => f.group))].filter((g) => g !== _("Publication")), [s]);
  const side = s.fields.filter((f) => f.group === _("Publication"));

  // Ctrl+S (or Cmd+S) saves.
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); form.current?.requestSubmit(); } };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const set = (key: string, v: unknown) => {
    setValues((x) => {
      const next = { ...x, [key]: v };
      // New item: derive the slug from the model code / main title until the slug is edited by hand.
      if (!slugTouched.current && (key === "name" || (key === "title" && type !== "products"))) next.slug = slugify(key === "name" ? String(v) : (v as I18n)[BASE] ?? "");
      return next;
    });
    setDirty(true);
    if (errors[key]) setErrors((e) => { const n = { ...e }; delete n[key]; return n; });
  };
  const blur = (f: Field) => {
    const err = validateField(f, values[f.key]);
    setErrors((e) => { const n = { ...e }; if (err) n[f.key] = err; else delete n[f.key]; return n; });
  };

  const textFields = s.fields.filter(isText);
  const has = (f: Field, l: Lang) => !!String((values[f.key] as I18n)?.[l] ?? "").trim();
  const missing = (l: Lang) => textFields.filter((f) => has(f, BASE) && !has(f, l)).length;

  const focusFirst = (errs: Record<string, string>) => {
    const first = s.fields.find((f) => errs[f.key]);
    if (first && isText(first)) setLang(BASE);
    window.setTimeout(() => {
      const el = document.getElementById(`f-${first?.key}`);
      el?.focus();
      el?.scrollIntoView({ block: "center" });
    }, 30);
  };

  const [conflict, setConflict] = useState(false); // a colleague saved this item first

  function submit(e: React.FormEvent) { e.preventDefault(); void save(); }

  async function save(force = false) {
    if (busy) return;
    const errs: Record<string, string> = {};
    for (const f of s.fields) { const er = validateField(f, values[f.key]); if (er) errs[f.key] = er; }
    setErrors(errs);
    if (Object.keys(errs).length) { focusFirst(errs); return; }
    setBusy(true);
    try {
      const r = await fetch(id == null ? `/api/admin/content/${type}` : `/api/admin/content/${type}/${id}`, {
        method: id == null ? "POST" : "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(force ? { ...values, force: true } : values),
      });
      if (r.status === 401) { toast.error(_("Session expirée"), { description: _("Reconnectez-vous dans un autre onglet, puis enregistrez de nouveau : votre texte est toujours là.") }); return; }
      if (r.status === 409) { setConflict(true); return; }
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; id?: number; updated_at?: number; errors?: Record<string, string> };
      if (!d.ok) {
        if (d.errors) { setErrors(d.errors); focusFirst(d.errors); }
        else toast.error(_("Enregistrement refusé"), { description: _("Erreur du serveur. Votre texte est toujours là, réessayez.") });
        return;
      }
      setDirty(false);
      setValues((x) => ({ ...x, updated_at: d.updated_at })); // the next save starts from this version
      setSavedAt(Date.now());
      setLive(Boolean(values.published));
      setLiveSlug(String(values.slug));
      toast.success(id == null ? _("Créé") : _("Enregistré"), { description: values.published ? _("Visible maintenant sur le site.") : _("Gardé en brouillon, invisible sur le site.") });
      if (id == null && d.id) router.replace(`${s.path}/${d.id}`);
      else router.refresh();
    } catch {
      toast.error(_("Pas de connexion"), { description: _("Votre texte est toujours là : enregistrez quand le réseau revient.") });
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    const r = await fetch(`/api/admin/content/${type}/${id}`, { method: "DELETE" }).catch(() => null);
    if (r?.ok) { setDirty(false); toast.success(_("Supprimé")); router.replace(s.path); router.refresh(); }
    else toast.error(_("Suppression impossible"), { description: _("Réessayez dans un instant.") });
  }

  const title = (type === "products" ? String(values.name || "") : (values.title as I18n)?.[BASE]) || (id == null ? NEW_TITLE[type] : _("Sans titre"));
  const nErr = Object.keys(errors).length;
  const stateText = busy ? _("Enregistrement…") : dirty ? _("Modifications non enregistrées") : savedAt ? _("Enregistré à {0}", new Date(savedAt).toLocaleTimeString(staffLocale, { hour: "2-digit", minute: "2-digit" })) : id == null ? _("Pas encore créé") : _("À jour");

  return (
    <form ref={form} onSubmit={submit} noValidate data-content-form={type}>
      <Confirm open={conflict} onOpenChange={setConflict} title={_("Un collègue a modifié cette fiche")}
        text={_("Elle a été enregistrée par quelqu'un d'autre pendant que vous l'aviez ouverte. Votre texte est toujours ici. Pour comparer, ouvrez la fiche dans un autre onglet. Vous pouvez aussi remplacer sa version par la vôtre.")}
        cancelLabel={_("Garder ma page ouverte")} confirmLabel={_("Remplacer par ma version")} danger onConfirm={() => void save(true)} />
      <TopBar title={title}
        before={<Link href={s.path} aria-label={_("Retour : {0}", s.label)} title={s.label} className="btn-icon -ms-1 shrink-0"><ArrowLeft size={19} strokeWidth={1.9} /></Link>}
        actions={<>
          <span className={`max-lg:hidden text-[13px] ${dirty ? "text-warn font-medium" : "text-ink-2"}`} role="status">{stateText}</span>
          {live && liveSlug && <a href={`/${BASE}/${s.publicPath}/${liveSlug}`} target="_blank" rel="noreferrer" className="btn btn-ghost max-md:hidden"><ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />{" "}{_("Voir sur le site")}</a>}
          <button type="submit" disabled={busy} className="btn btn-primary md:min-w-[124px]" data-content-submit>
            {busy ? <Spinner /> : !dirty && savedAt ? <Check size={17} strokeWidth={2.25} aria-hidden="true" /> : null}{id == null ? _("Créer") : _("Enregistrer")}
          </button>
        </>} />

      <div className="px-4 md:px-6 pt-4 pb-12 grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start max-w-[1240px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5" id="content-fields">
          {nErr > 0 && (
            <p role="alert" className="flex gap-2 items-center rounded-md bg-danger-soft text-danger px-4 py-3 font-medium" data-form-errors>
              <CircleAlert size={17} strokeWidth={2} className="shrink-0" aria-hidden="true" />{nErr === 1 ? _("Un champ est à corriger.") : _("{0} champs sont à corriger.", nErr)}
              <button type="button" className="underline underline-offset-4" onClick={() => focusFirst(errors)}>{_("Voir le premier")}</button>
            </p>
          )}
          {locales.length > 1 && <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TabBar data-lang-tabs label={_("Langue des textes")} controls="content-fields" value={lang} onChange={setLang}
              tabs={locales.map((l) => ({ id: l, lang: l, label: <>{localeNames[l]}{l !== BASE && missing(l) > 0 && <span lang={brand.staffLanguage} className="num text-[12px] opacity-90" title={_("{0} à traduire", missing(l))}>({missing(l)}<span className="sr-only">{" "}{_("textes à traduire")}</span>)</span>}</> }))} />
            <p className="text-[13px] text-ink-2">{lang === BASE ? _("Cette langue sert de secours quand une traduction manque.") : missing(lang) ? _("Textes à traduire en {0} : {1}.", LANG_NAME[lang], missing(lang)) : _("Tout est traduit en {0}.", LANG_NAME[lang])}</p>
          </div>}
          {groups.map((g) => {
            const fields = s.fields.filter((f) => f.group === g);
            const dense = fields.length > 4 && fields.every((f) => f.kind === "number");
            return (
              <section key={g} className="card p-4 md:p-5" aria-label={g}>
                <h2 className="text-[16px] mb-4">{g}</h2>
                <div className={`grid gap-x-5 gap-y-4 ${dense ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-[minmax(0,1fr)] sm:grid-cols-2"}`}>
                  {fields.map((f) => (
                    <FieldInput key={f.key} f={f} value={values[f.key]} error={errors[f.key]} lang={lang} photos={photos}
                      onChange={(v) => { if (f.key === "slug") slugTouched.current = true; set(f.key, v); }} onBlur={() => blur(f)} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:sticky xl:top-[calc(var(--top-h)+16px)]">
          <section className="card p-4 md:p-5" aria-label={_("Publication")}>
            <h2 className="text-[16px] mb-2">{_("Publication")}</h2>
            <p className="flex items-center gap-2 text-[13px] text-ink-2 mb-3">{id == null ? _("Pas encore créé") : <>{_("Actuellement")}{" "}<PublishTag on={live} /></>}</p>
            <div className="grid gap-4">
              {side.filter((f) => f.key === "published").concat(side.filter((f) => f.key !== "published")).map((f) => (
                <FieldInput key={f.key} f={f} value={values[f.key]} error={errors[f.key]} lang={lang} photos={photos} onChange={(v) => set(f.key, v)} onBlur={() => blur(f)}
                  hint={f.key === "published" ? (Boolean(values.published) !== live ? _("Prend effet à l'enregistrement.") : undefined) : f.key === "sample" ? _("Le site affiche une petite mention.") : undefined} />
              ))}
            </div>
          </section>
          {id != null && (
            <button type="button" className="btn btn-danger-ghost justify-self-start" onClick={() => setDeleting(true)} data-delete><Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />{" "}{_("Supprimer")}{" "}{THIS[type]}</button>
          )}
        </aside>
      </div>

      <Confirm open={deleting} onOpenChange={setDeleting} danger title={_("Supprimer « {0} » ?", title)} confirmLabel={_("Supprimer")} onConfirm={() => void del()}
        text={_("La page disparaît du site et les textes de toutes les langues sont effacés. Pour la cacher sans rien perdre, désactivez plutôt la publication.")} />
      <Confirm open={guard.asking} onOpenChange={guard.setAsking} title={_("Quitter sans enregistrer ?")} cancelLabel={_("Rester ici")} confirmLabel={_("Quitter sans enregistrer")} danger onConfirm={guard.leave}
        text={_("Vos dernières modifications ne sont pas enregistrées et seront perdues.")} />
    </form>
  );
}

function FieldInput({ f, value, error, lang, photos, hint, onChange, onBlur }: {
  f: Field; value: unknown; error?: string; lang: Lang; photos: LibPhoto[]; hint?: string; onChange: (v: unknown) => void; onBlur: () => void;
}) {
  const id = `f-${f.key}`;
  const note = hint ?? f.hint;
  const desc = [error ? `${id}-err` : null, note ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  if (f.kind === "bool") return <Switch id={id} checked={Boolean(value)} onChange={onChange} label={f.label} hint={hint} />;
  if (f.kind === "photos" || f.kind === "photo") {
    const arr = f.kind === "photos" ? ((value as string[]) ?? []) : value ? [String(value)] : [];
    return (
      <div className="sm:col-span-2">
        <PhotoPicker id={id} label={f.label} multiple={f.kind === "photos"} value={arr} library={photos} onChange={(v) => onChange(f.kind === "photos" ? v : v[0] ?? "")} />
      </div>
    );
  }
  const label = (
    <label htmlFor={id} className="field-label">
      {f.label}{f.unit && <span className="text-ink-2 font-normal"> ({f.unit})</span>}
      {isText(f) && locales.length > 1 && <span className="text-ink-2 font-normal">{_(", en")}{" "}{LANG_NAME[lang]}</span>}
      {f.required && <span className="text-ink-2 font-normal"> <span aria-hidden="true">*</span><span className="sr-only">{_("obligatoire")}</span></span>}
    </label>
  );
  const foot = (
    <>
      {error && <p id={`${id}-err`} className="field-error"><CircleAlert size={15} strokeWidth={2} className="shrink-0 mt-0.5" aria-hidden="true" />{error}</p>}
      {note && <p id={`${id}-hint`} className="text-[12.5px] text-ink-2">{note}</p>}
    </>
  );
  if (isText(f)) {
    const o = (value as I18n) ?? {};
    const base = o[BASE] ?? "";
    const common = {
      id, value: o[lang] ?? "", dir: dirOf(lang), lang, "aria-required": f.required && lang === BASE,
      "aria-invalid": !!error && lang === BASE, "aria-describedby": desc, onBlur, className: "input",
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...o, [lang]: e.target.value }),
    };
    return (
      <div className="field sm:col-span-2">
        {label}
        {f.kind === "i18n" ? <input {...common} /> : <textarea {...common} rows={f.key === "body" ? 16 : 3} />}
        {lang !== BASE && base && !o[lang]?.trim() && <p className="text-[12.5px] text-ink-2 [overflow-wrap:anywhere]">{_("Texte en {0} : {1}", LANG_NAME[BASE], base.length > 220 ? `${base.slice(0, 220)}…` : base)}</p>}
        {foot}
      </div>
    );
  }
  const common = { id, value: String(value ?? ""), onBlur, "aria-invalid": !!error, "aria-required": f.required, "aria-describedby": desc };
  return (
    <div className="field">
      {label}
      {f.kind === "select"
        ? <select {...common} className="input" onChange={(e) => onChange(e.target.value)}>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        : <input {...common} className={`input ${f.kind === "number" ? "num" : ""}`} type={f.kind === "date" ? "date" : f.kind === "month" ? "month" : "text"}
            inputMode={f.kind === "number" ? "decimal" : undefined} autoCapitalize={f.key === "slug" ? "none" : undefined} spellCheck={f.key === "slug" ? false : undefined}
            onChange={(e) => onChange(e.target.value)} />}
      {foot}
    </div>
  );
}
