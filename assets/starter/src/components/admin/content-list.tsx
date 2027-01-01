"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, CircleCheck, FilePen, ImageOff, Plus, SearchX } from "lucide-react";
import { SCHEMAS, type ContentType } from "@/lib/db/content-schema";
import { Notice, SearchField, TopBar } from "./topbar";
import { TabBar } from "./tabs";
import { brand } from "@/site/brand";
import { FIGURE } from "@/site/business";
import { defaultLocale, t as say } from "@/i18n/config";
import { _, staffLocale } from "@/site/text/staff";

type Row = Record<string, unknown>;
type Filter = "all" | "published" | "draft";
const t = (j: unknown) => { try { return (JSON.parse(String(j)) as Record<string, string>)[defaultLocale] ?? ""; } catch { return String(j ?? ""); } };
const firstPhoto = (r: Row) => {
  if (r.cover) return String(r.cover);
  try { return (JSON.parse(String(r.images ?? r.photos ?? "[]")) as string[])[0] ?? null; } catch { return null; }
};
const TEXT: Record<ContentType, { add: string; empty: string; draft: string }> = {
  products: { add: _("Ajouter un produit"), empty: _("Ajoutez le premier modèle de la gamme."), draft: _("Brouillons") },
  projects: { add: _("Ajouter une réalisation"), empty: _("Ajoutez un premier chantier avec ses photos."), draft: _("Brouillons") },
  posts: { add: _("Écrire un article"), empty: _("Écrivez un premier article."), draft: _("Brouillons") },
};

/** Publication state: always an icon and a word. */
export function PublishTag({ on }: { on: boolean }) {
  return on
    ? <span className="tag bg-ok-soft text-ok"><CircleCheck size={13} strokeWidth={2} aria-hidden="true" />{_("Publié")}</span>
    : <span className="tag bg-surface text-ink-2"><FilePen size={13} strokeWidth={2} aria-hidden="true" />{_("Brouillon")}</span>;
}

export function ContentList({ type, rows }: { type: ContentType; rows: Row[] }) {
  const s = SCHEMAS[type];
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const fold = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const shown = useMemo(() => {
    const n = fold(q.trim());
    return rows.filter((r) => (filter === "all" || (filter === "published") === !!Number(r.published)) && (!n || fold(`${r.name ?? ""} ${t(r.title)} ${r.slug} ${r.city ?? ""}`).includes(n)));
  }, [rows, q, filter]);
  const published = rows.filter((r) => Number(r.published)).length;

  const option = (key: string, v: unknown) => s.fields.find((f) => f.key === key)?.options?.find((o) => o.value === v)?.label ?? (v ? String(v) : null);
  const meta = (r: Row) => {
    if (type === "products") return [option("family", r.family), r.figure && FIGURE ? `${Number(r.figure).toLocaleString(staffLocale)} ${say(FIGURE.unit, brand.staffLanguage)}` : null];
    if (type === "projects") return [r.city, option("sector", r.sector)];
    return [option("category", r.category), r.date ? new Date(`${r.date}T12:00:00`).toLocaleDateString(staffLocale, { dateStyle: "medium" }) : null];
  };

  return (
    <div data-content-list={type}>
      <TopBar title={s.label} count={rows.length}
        search={<SearchField value={q} onChange={setQ} label={_("Rechercher dans {0}", s.label)} placeholder={type === "products" ? _("Modèle ou nom") : type === "projects" ? _("Titre ou ville") : _("Titre")} />}
        actions={<Link href={`${s.path}/new`} className="btn btn-primary max-md:!px-3" data-content-new><Plus size={17} strokeWidth={2} aria-hidden="true" /><span className="max-sm:sr-only">{TEXT[type].add}</span></Link>} />
      <div className="px-4 md:px-6 pt-4 pb-10 grid grid-cols-[minmax(0,1fr)] gap-4 max-w-[1240px]">
        <TabBar label={_("Publication")} controls="content-rows" value={filter} onChange={setFilter} className="justify-self-start" tabs={[
          { id: "all", label: <>{_("Tous")}{" "}<span className="num">{rows.length}</span></> },
          { id: "published", label: <>{_("Publiés")}{" "}<span className="num">{published}</span></> },
          { id: "draft", label: <>{TEXT[type].draft} <span className="num">{rows.length - published}</span></> },
        ]} />
        <div id="content-rows">
          {shown.length === 0 ? (
            rows.length ? (
              <Notice icon={SearchX} title={_("Rien ne correspond")} text={_("Essayez un autre mot ou affichez tous les éléments.")}>
                <button type="button" className="btn btn-ghost" onClick={() => { setQ(""); setFilter("all"); }}>{_("Tout afficher")}</button>
              </Notice>
            ) : (
              <Notice icon={FilePen} title={_("Rien ici pour l'instant")} text={TEXT[type].empty}><Link href={`${s.path}/new`} className="btn btn-primary">{TEXT[type].add}</Link></Notice>
            )
          ) : (
            <ul className="card divide-y">
              {shown.map((r) => {
                const ph = firstPhoto(r);
                const parts = meta(r).filter(Boolean).map(String);
                return (
                  <li key={Number(r.id)}>
                    <Link href={`${s.path}/${Number(r.id)}`} className="flex items-center gap-4 px-3 md:px-4 py-2.5 hover:bg-bg first:rounded-t-lg">
                      <span className="relative w-[68px] h-[51px] rounded-sm overflow-hidden bg-surface shrink-0 grid place-items-center text-ink-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {ph ? <img src={`/photos/${ph}-800.webp`} alt="" width={68} height={51} loading="lazy" className="absolute inset-0 size-full object-cover" /> : <ImageOff size={18} strokeWidth={1.6} aria-label={_("Sans photo")} />}
                      </span>
                      <span className="min-w-0 flex-1 md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-4 md:items-center">
                        <span className="min-w-0">
                          {type === "products" && <span className="block font-semibold text-[14.5px] truncate">{String(r.name)}</span>}
                          <span className={`block truncate ${type === "products" ? "text-[13px] text-ink-2" : "font-semibold text-[14.5px]"}`}>{t(r.title)}</span>
                        </span>
                        <span className="block text-[13px] text-ink-2 truncate num">{parts.join(", ")}</span>
                        <span className="md:hidden flex flex-wrap gap-1.5 mt-1.5"><PublishTag on={!!Number(r.published)} />{!!Number(r.sample) && <span className="tag bg-warn-soft text-warn">{_("À confirmer")}</span>}</span>
                      </span>
                      <span className="max-md:hidden w-[104px]">{!!Number(r.sample) && <span className="tag bg-warn-soft text-warn" title={_("Données indicatives, à confirmer")}>{_("À confirmer")}</span>}</span>
                      <span className="max-md:hidden w-[92px]"><PublishTag on={!!Number(r.published)} /></span>
                      <span className="max-lg:hidden w-[130px] text-[13px] text-ink-2 num" suppressHydrationWarning>{_("Modifié le {0}", new Date(Number(r.updated_at)).toLocaleDateString(staffLocale, { day: "2-digit", month: "2-digit" }))}</span>
                      <ChevronRight size={17} strokeWidth={1.75} className="text-ink-3 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
