/*
  The brand's colours, from its logo to src/site/theme.css.
    node scripts/palette.mjs --logo public/brand/logo.png              reads the logo, proposes the palette, writes it
    node scripts/palette.mjs --main "#24408f" --accent "#9cbd3c"       when the two brand colours are known
    … --navy "#0d1b41" --teal "#1f7a72"                                to fix a role by hand
    … --dry                                                            shows without writing
    node scripts/palette.mjs --check                                   contrast of the palette in place
  How it thinks: one hue carries the brand (dark for grounds and text, middle for links), one accent does one job (the main
  action), and a bridge tone between the two makes the gradient of the bands feel like the logo. Everything else is neutral.
*/
import fs from "node:fs";

const FILE = "src/site/theme.css";
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const flag = (n) => process.argv.includes(`--${n}`);
const say = (...x) => console.log(...x);

/* ---------- colour maths (OKLCH: equal steps look equal) ---------- */
const rgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h?.trim() ?? ""); if (!m) { console.error(`Not a colour: ${h} (write it as "#1a2b3c", with quotes)`); process.exit(1); } return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)); };
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
function lch(hex) {
  const [r, g, b] = rgb(hex).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}
function hexOf(L, C, h) {
  for (; ; C -= 0.004) {
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (C <= 0 || c.every((v) => v >= -0.0005 && v <= 1.0005)) return "#" + c.map((v) => Math.round(Math.min(255, Math.max(0, gam(Math.min(1, Math.max(0, v)))))).toString(16).padStart(2, "0")).join("");
  }
}
const lum = (hex) => { const [r, g, b] = rgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hueGap = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
/** Moves the lightness until the colour reaches the contrast wanted against `ground`. */
function until(c, ground, min, step) { let L = c.L, out = hexOf(L, c.C, c.h); while (contrast(out, ground) < min && L > 0.05 && L < 0.98) { L += step; out = hexOf(L, c.C, c.h); } return out; }

/* ---------- reading the logo ---------- */
async function fromLogo(file) {
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(file).resize(260, 260, { fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const bins = new Map(); let ink = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i + 3] < 200) continue;
    const hex = "#" + [0, 1, 2].map((k) => data[i + k].toString(16).padStart(2, "0")).join(""), c = lch(hex);
    if (c.L > 0.96 && c.C < 0.02) continue;              // white ground
    ink++;
    if (c.C < 0.035) continue;                            // black and greys
    const k = Math.round(c.h / 20) % 18, b = bins.get(k) ?? { n: 0, L: 0, C: 0, x: 0, y: 0 };
    b.n++; b.L += c.L; b.C += c.C; b.x += Math.cos(c.h * Math.PI / 180); b.y += Math.sin(c.h * Math.PI / 180); bins.set(k, b);
  }
  const found = [...bins.values()].filter((b) => b.n > ink * 0.02).map((b) => ({ share: b.n / ink, L: b.L / b.n, C: b.C / b.n, h: (Math.atan2(b.y, b.x) * 180 / Math.PI + 360) % 360 })).sort((a, b) => b.share - a.share);
  const distinct = []; for (const c of found) if (!distinct.some((d) => hueGap(d.h, c.h) < 28)) distinct.push({ ...c, hex: hexOf(c.L, c.C, c.h) });
  return distinct;
}

/* ---------- the roles ---------- */
function derive({ main, accent, navy, teal }) {
  // Black, white or grey cannot be the accent: when one brand colour is neutral, the other one calls and the neutral carries.
  if (lch(accent).C < 0.03 && lch(main).C >= 0.03) { [main, accent] = [accent, main]; say("  The neutral colour becomes the ground, the other one the accent."); }
  // The deeper colour carries text and grounds, the brighter one calls.
  else if (contrast(main, "#ffffff") < 4 && contrast(accent, "#ffffff") > contrast(main, "#ffffff")) { [main, accent] = [accent, main]; say("  The deeper colour carries the brand, the brighter one becomes the accent."); }
  const a = lch(accent);
  let m = lch(main);
  const neutral = m.C < 0.03;
  if (neutral) { navy ??= m.L < 0.34 ? main : undefined; m = { L: 0.4, C: 0.045, h: 262 }; teal ??= hexOf(0.49, 0.035, 262); }
  // A very dark logo colour is the ground, not the link: keep it as navy and take a middle tone of the same hue for links.
  if (m.L < 0.34) { navy ??= main; m = { L: 0.42, C: Math.max(0.1, m.C), h: m.h }; }
  const blue = until({ L: Math.min(m.L, 0.52), C: m.C, h: m.h }, "#ffffff", 5.5, -0.01);
  const b = lch(blue);
  navy ??= hexOf(0.23, Math.min(0.075, b.C * 0.6), b.h);
  // The bridge: on the way from the main hue to the accent, by the side that avoids purple and pink unless the brand lives there.
  if (!teal) {
    const ways = [1, -1].map((dir) => { const gap = (((a.h - b.h) * dir) % 360 + 360) % 360, move = Math.min(gap / 2, gap > 180 ? 50 : 72); return { gap, h: (b.h + dir * move + 360) % 360 }; });
    const purple = (h) => h > 285 && h < 350;
    const way = ways.sort((x, y) => (purple(x.h) - purple(y.h)) || x.gap - y.gap)[0];
    teal = until({ L: 0.53, C: Math.min(0.1, Math.max(0.06, (b.C + a.C) / 2.6)), h: way.h }, "#ffffff", 5.1, -0.01);
  }
  // Dark text on the accent when it is bright, white when it is deep. A muddy middle is lightened until dark text reads well.
  let brk = accent, on = "#ffffff";
  if (contrast(accent, "#ffffff") < 4.6) { on = navy; brk = until(a, navy, 5.2, 0.01); }
  else brk = until(a, navy, 3.1, 0.005);                  // a deep accent must still show on the dark footer
  const k = lch(brk), hover = hexOf(k.L + (on === navy ? 0.055 : -0.05), k.C, k.h);
  return {
    navy, blue, teal, break: brk, "break-hover": hover, "on-break": on,
    mist: hexOf(0.973, 0.007, b.h), mint: hexOf(0.945, Math.min(0.042, k.C * 0.32), k.h), ink: navy, "ink-2": until({ L: 0.49, C: 0.035, h: b.h }, "#ffffff", 6, -0.01),
  };
}

function audit(p) {
  const rows = [
    ["text on white", p.ink, "#ffffff", 7], ["secondary text on white", p["ink-2"], "#ffffff", 4.5], ["secondary text on the cool ground", p["ink-2"], p.mist, 4.5],
    ["links and small buttons", p.blue, "#ffffff", 4.5], ["links on the cool ground", p.blue, p.mist, 4.5], ["white on the dark ground", "#ffffff", p.navy, 7], ["white on the bridge tone", "#ffffff", p.teal, 4.5],
    ["text on the main button", p["on-break"], p.break, 4.5], ["text on the main button, hover", p["on-break"], p["break-hover"], 4.5], ["accent on the dark ground", p.break, p.navy, 3], ["text on the pale accent", p.ink, p.mint, 7],
  ];
  let bad = 0;
  for (const [what, a, b, min] of rows) { const c = contrast(a, b), ok = c >= min; if (!ok) bad++; say(`  ${ok ? "ok  " : "LOW "} ${c.toFixed(1).padStart(5)}:1  (needs ${min})  ${what}  ${a} / ${b}`); }
  const h = lch(p.break), m = lch(p.blue);
  if (hueGap(h.h, m.h) < 40 && Math.abs(h.L - m.L) < 0.2) { say("  NOTE  the accent is close to the main colour: the main button will not stand out. Choose a second colour with the client."); }
  return bad;
}
const read = () => { const css = fs.readFileSync(FILE, "utf8"); return Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((x) => [x[1], x[2]])); };

if (flag("check")) { const bad = audit(read()); say(bad ? `\n${bad} pairs are hard to read.` : "\nEvery pair is readable."); process.exit(bad ? 1 : 0); }

let main = arg("main"), accent = arg("accent");
if (arg("logo")) {
  const c = await fromLogo(arg("logo"));
  say("Colours found in the logo:"); for (const x of c) say(`  ${x.hex}  ${Math.round(x.share * 100)}% of the drawing`);
  const deep = [...c].sort((x, y) => x.L - y.L)[0], bright = [...c].sort((x, y) => y.L + y.C - x.L - x.C).find((x) => x !== deep);
  if (c.length >= 2) { main ??= deep.hex; accent ??= bright.hex; }
  else if (c.length === 1) {
    if (contrast(c[0].hex, "#ffffff") >= 3.4) { main ??= c[0].hex; if (!accent) { accent = hueGap(c[0].h, 75) < 60 ? "#1f7a72" : "#e0a53a"; say(`  Only one colour: ${accent} proposed as the accent. Ask the client before keeping it.`); } }
    else { accent ??= c[0].hex; if (!main) { main = "#2a4d86"; say(`  Only one bright colour: it becomes the accent, on a neutral deep blue (${main}). Ask the client before keeping it.`); } }
  } else { main ??= "#2a3f5f"; accent ??= "#e0a53a"; say("  A black or grey logo: slate and amber proposed. Ask the client which colour is theirs."); }
}
if (!main || !accent) { console.error('Give --logo <file>, or --main "#…" and --accent "#…". See the top of this file.'); process.exit(1); }

const p = derive({ main: "#" + main.replace("#", "").toLowerCase(), accent: "#" + accent.replace("#", "").toLowerCase(), navy: arg("navy"), teal: arg("teal") });
say("\nPalette:"); for (const [k, v] of Object.entries(p)) say(`  --${k.padEnd(12)} ${v}`);
say("\nContrast:"); const bad = audit(p);
if (!flag("dry")) {
  const old = fs.readFileSync(FILE, "utf8"), head = old.slice(0, old.indexOf(":root"));
  const three = (h) => rgb(h).join(" ");
  fs.writeFileSync(FILE, `${head}:root {\n${Object.entries(p).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n  --navy-rgb: ${three(p.navy)};\n  --blue-rgb: ${three(p.blue)};\n  --teal-rgb: ${three(p.teal)};\n  --break-rgb: ${three(p.break)};\n}\n`);
  say(`\nWritten to ${FILE}. Redraw the sample pictures in these colours with: npm run samples -- --force`);
}
process.exit(bad ? 1 : 0);
