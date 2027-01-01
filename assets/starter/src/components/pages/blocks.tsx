import "./pages.css";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n";
import { brand } from "@/site/brand";
import type { FilmName } from "@/site/media";
import { type Photo } from "@/lib/content/photos";
import { Reveal } from "./reveal";
import { CtaBand, PageBand } from "@/components/sections/band";
import { cn } from "@/lib/utils";

/** Section heading size used on every inner page. */
export const H2 = "font-display font-[700] text-[clamp(28px,2.8vw,40px)] leading-[1.15]";

/** null when the company has no WhatsApp: the button is then left out. */
export const waLink = (text: string) => (brand.whatsapp ? `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}` : null);
export const telLink = () => `tel:${brand.phone.replace(/\s/g, "")}`;

/** Page opening: the brand band with a centred title (shared by every page). */
export function PageHead({ title, lead, film, children }: { title: string; lead?: string; film?: FilmName; children?: ReactNode }) {
  return <PageBand title={title} lead={lead} film={film}>{children}</PageBand>;
}

/** Centered section title (no eyebrow), optional one-line lead. */
export function SectionTitle({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  return (
    <div className={cn("text-center mx-auto max-w-[760px] mb-10 md:mb-12", className)}>
      <h2 className={H2}>{title}</h2>
      {lead && <p className="mt-3 text-[17px] text-ink-2">{lead}</p>}
    </div>
  );
}

/** Photo with a fixed aspect ratio box (zero CLS) and a clip-path reveal. */
export function Figure({ p, alt, ratio = "4/3", sizes, priority, className, reveal = true, small }: { p: Photo; alt: string; ratio?: string; sizes: string; priority?: boolean; className?: string; reveal?: boolean; small?: boolean }) {
  const img = (
    <Image quality={90} src={small ? p.small : p.src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
  );
  const cls = cn("relative overflow-hidden rounded-[var(--radius-lg)] bg-surface", className);
  return reveal && !priority
    ? <Reveal kind="clip" className={cls} style={{ aspectRatio: ratio }}>{img}</Reveal>
    : <div className={cls} style={{ aspectRatio: ratio }}>{img}</div>;
}

/** A text link with an arrow that nudges on hover (parent hover moves child). */
export function ArrowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2 font-semibold text-ink min-h-11", className)}>
      <span className="underline decoration-line underline-offset-[6px] group-hover:decoration-ink transition-[text-decoration-color] duration-200">{children}</span>
      <ArrowRight className="size-[18px] rtl:-scale-x-100 transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)]:group-hover:translate-x-0.5 rtl:[@media(hover:hover)]:group-hover:-translate-x-0.5" strokeWidth={1.75} aria-hidden />
    </Link>
  );
}

/** Closing: the brand band with two wide buttons (quote, contact). */
export function Close({ locale, title, lead, quoteLabel, href, flush }: { locale: Locale; title: string; lead: string; quoteLabel: string; href?: string; flush?: boolean }) {
  return <div className={flush ? undefined : "mt-16 md:mt-20"}><CtaBand title={title} lead={lead} quote={quoteLabel} quoteHref={href ?? `/${locale}/quote`} contact={getDict(locale).ui.contactUs} contactHref={`/${locale}/contact`} /></div>;
}

export function SampleNotice({ children }: { children: ReactNode }) {
  return <p className="text-[14px] text-warn">{children}</p>;
}

export function Placeholder({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-[var(--radius-sm)] bg-surface px-2 py-0.5 text-[14px] text-ink-3" data-placeholder>{children}</span>;
}
