import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { defaultLocale, isLocale, t, type Locale } from "@/i18n/config";
import { getDict, type Dict } from "@/i18n";
import { PICTURES } from "@/site/media";
import { brand } from "@/site/brand";
import { FIGURE } from "@/site/business";
import { inData } from "@/lib/data-dir";
import { photo } from "./photos";

/* Shared Open Graph renderer: real photo on the right, big type on the left, brand mark. 1200×630. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const fontDir = path.join(process.cwd(), "src/lib/content/fonts");
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]> | null = null;
const loadFonts = () => (fonts ??= Promise.all([
  fs.readFile(path.join(fontDir, "IBMPlexSansArabic-Bold.ttf")).then((data) => ({ name: "Plex", data, weight: 700 as const, style: "normal" as const })),
  fs.readFile(path.join(fontDir, "IBMPlexSansArabic-Regular.ttf")).then((data) => ({ name: "Plex", data, weight: 400 as const, style: "normal" as const })),
]));

/** The accent of src/site/theme.css, so shared links always wear the current brand colour. */
let accent: Promise<string> | null = null;
const loadAccent = () => (accent ??= fs.readFile(path.join(process.cwd(), "src/site/theme.css"), "utf8").then((css) => css.match(/--break:\s*(#[0-9a-f]{6})/i)?.[1] ?? "#12203a", () => "#12203a"));

async function jpeg(name?: string | null) {
  const ph = photo(name);
  if (!ph) return null;
  const buf = await sharp(ph.name.startsWith("upload--") ? inData("photos", path.basename(ph.small)) : path.join(process.cwd(), "public", ph.small)).resize(560, 630, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

/** Satori has no bidi: for Arabic, lay words out right-to-left ourselves. */
function Words({ text, rtl, style }: { text: string; rtl?: boolean; style: React.CSSProperties }) {
  if (!rtl) return <div style={style}>{text}</div>;
  return (
    <div style={{ ...style, display: "flex", flexWrap: "wrap", flexDirection: "row-reverse", justifyContent: "flex-start", columnGap: "0.28em" }}>
      {text.split(/\s+/).map((w, i) => <span key={i}>{w}</span>)}
    </div>
  );
}

export async function renderOg({ l, title, kicker, photoName, figure }: { l: Locale; title: string; kicker?: string; photoName?: string | null; figure?: string }) {
  const rtl = l === "ar";
  const [f, img, color] = await Promise.all([loadFonts(), jpeg(photoName), loadAccent()]);
  const logo = `data:image/png;base64,${(await fs.readFile(path.join(process.cwd(), "public", brand.logo.src))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: rtl ? "row-reverse" : "row", background: "#ffffff", fontFamily: "Plex" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 56px 48px", textAlign: rtl ? "right" : "left", alignItems: rtl ? "flex-end" : "flex-start" }}>
          <img src={logo} width={230} height={Math.min(90, Math.round((230 * brand.logo.height) / brand.logo.width))} style={{ objectFit: "contain" }} alt="" />
          <div style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start" }}>
            {kicker && <Words rtl={rtl} text={kicker.length > 110 ? kicker.slice(0, 108) + "…" : kicker} style={{ fontSize: 26, color: "#4b5567", fontWeight: 400, marginBottom: 12, maxWidth: 560 }} />}
            <Words rtl={rtl} text={title} style={{ fontSize: title.length > 40 ? 54 : 68, lineHeight: 1.1, color: "#141b2d", fontWeight: 700, letterSpacing: rtl ? 0 : -1.5, maxWidth: 560 }} />
          </div>
          {figure ? (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
              <div style={{ fontSize: 84, fontWeight: 700, color: "#141b2d", lineHeight: 1, borderBottom: `8px solid ${color}`, paddingBottom: 4 }}>{figure}</div>
              <div style={{ fontSize: 30, color: "#4b5567", marginBottom: 14 }}>{FIGURE ? t(FIGURE.unit, l) : ""}</div>
            </div>
          ) : <div style={{ width: 120, height: 8, borderRadius: 4, background: color }} />}
        </div>
        {img && <img src={img} width={560} height={630} style={{ objectFit: "cover" }} alt="" />}
      </div>
    ),
    { ...ogSize, fonts: f },
  );
}

type Share = { title: string; kicker?: string; photoName?: string | null; figure?: string };
/** Share picture of a route: `pick` returns its words and photo from the address. */
export const shareImage = <P extends { locale: string }>(pick: (l: Locale, d: Dict, params: P) => Share) =>
  async function Image({ params }: { params: Promise<P> }) {
    const ps = await params;
    const l = isLocale(ps.locale) ? ps.locale : defaultLocale;
    return renderOg({ l, photoName: PICTURES.share, ...pick(l, getDict(l), ps) });
  };
