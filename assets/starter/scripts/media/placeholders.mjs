/*
  Draws stand-in pictures, films and logos in the colours of src/site/theme.css, so the site can be judged before the client's
  media arrive. Every file says "sample": none may stay on a published site (npm run check reports them).
    node scripts/media/placeholders.mjs            missing files only
    node scripts/media/placeholders.mjs --force    redraw everything (after a palette change)
*/
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const force = process.argv.includes("--force");
const css = fs.readFileSync("src/site/theme.css", "utf8");
const brand = fs.readFileSync("src/site/brand.ts", "utf8");
const col = (n) => new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, "i").exec(css)[1];
const [navy, blue, teal, accent] = ["navy", "blue", "teal", "break"].map(col);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => "#" + hex(a).map((v, i) => Math.round(v * (1 - k) + hex(b)[i] * k).toString(16).padStart(2, "0")).join("");
const W = 2400, H = 1600;
const todo = (f) => force || !fs.existsSync(f);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

/* Eight calm scenes: enough variety to judge crops, tints and rhythm. */
const sky = (a, b) => `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mix(blue, "#ffffff", 0.35)}"/><stop offset="1" stop-color="${mix(navy, "#ffffff", 0.12)}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#s)"/>`;
const pale = mix(blue, "#ffffff", 0.82), light = mix(teal, "#ffffff", 0.7), mid = mix(blue, "#ffffff", 0.45), dark = mix(navy, "#ffffff", 0.08);
const hill = (y, h, c) => `<path fill="${c}" d="M0 ${y} C 500 ${y - h}, 900 ${y + h * 0.5}, 1300 ${y - h * 0.4} S 2100 ${y - h}, 2400 ${y - h * 0.2} V1600 H0Z"/>`;
const SCENES = [
  /* hall front */ () => sky(pale, "#ffffff") + hill(1050, 160, light) + `<path d="M420 1250V640l420-170 420 170 420-170 420 170v610z" fill="url(#f)"/>` + range(6, (i) => `<rect x="${500 + i * 260}" y="820" width="170" height="${i === 2 ? 430 : 200}" fill="${i === 2 ? accent : mix(pale, "#ffffff", 0.4)}"/>`) + `<rect y="1250" width="${W}" height="350" fill="${mix(navy, "#ffffff", 0.72)}"/>`,
  /* stacked units */ () => sky("#ffffff", pale) + `<rect y="1180" width="${W}" height="420" fill="${mix(navy, "#ffffff", 0.78)}"/>` + range(9, (i) => { const c = [blue, teal, dark, accent, mid][i % 5], r = Math.floor(i / 3); return `<rect x="${330 + (i % 3) * 590 + r * 30}" y="${940 - r * 250}" width="560" height="240" fill="${c}"/>` + range(8, (k) => `<rect x="${365 + (i % 3) * 590 + r * 30 + k * 62}" y="${970 - r * 250}" width="14" height="180" fill="#fff" opacity=".16"/>`); }),
  /* workshop inside */ () => sky(mix(navy, "#ffffff", 0.2), mix(blue, "#ffffff", 0.55)) + range(7, (i) => `<path d="M${i * 400 - 60} 0h90l${(3 - i) * 60} 900h-40z" fill="${dark}" opacity=".55"/>`) + range(5, (i) => `<rect x="${180 + i * 440}" y="230" width="280" height="330" fill="${pale}" opacity=".9"/>`) + `<path d="M0 1100h2400v500H0z" fill="${mix(navy, "#ffffff", 0.35)}"/><path d="M0 1600L900 1100h600l900 500z" fill="${mix(navy, "#ffffff", 0.5)}"/><rect x="960" y="880" width="480" height="260" rx="8" fill="${accent}"/><rect x="1010" y="930" width="180" height="110" fill="${dark}"/>`,
  /* towers */ () => sky(mix(teal, "#ffffff", 0.6), "#ffffff") + range(11, (i) => { const h = [620, 880, 520, 1040, 700, 940, 560, 1120, 640, 820, 500][i], x = i * 222 - 20; return `<rect x="${x}" y="${1380 - h}" width="200" height="${h}" fill="${[mid, blue, light, dark, teal][i % 5]}"/>` + range(Math.floor(h / 95), (k) => `<rect x="${x + 28}" y="${1420 - h + k * 90}" width="144" height="34" fill="#fff" opacity=".22"/>`); }) + `<rect y="1380" width="${W}" height="220" fill="${mix(navy, "#ffffff", 0.6)}"/>`,
  /* road through hills */ () => sky(pale, "#ffffff") + `<circle cx="1800" cy="480" r="150" fill="${accent}" opacity=".85"/>` + hill(760, 220, light) + hill(960, 190, mix(teal, "#ffffff", 0.35)) + hill(1180, 140, teal) + `<path d="M900 1600C1100 1350 1500 1280 1420 1160c-30-50-120-60-90-110l40 6c-10 40 100 50 130 120 60 130-120 220-60 424z" fill="${dark}"/>`,
  /* roof with panels */ () => sky(mix(blue, "#ffffff", 0.6), "#ffffff") + hill(980, 120, light) + `<path d="M100 1500L620 700h1500l240 800z" fill="${mix(navy, "#ffffff", 0.2)}"/>` + range(18, (i) => { const r = Math.floor(i / 6), c = i % 6; return `<path d="M${560 + c * 250 - r * 100} ${790 + r * 210}h210l${(c - 2) * 12} 170h-250z" fill="${i === 8 ? accent : blue}" stroke="${pale}" stroke-width="6"/>`; }),
  /* bench and tools */ () => sky("#ffffff", pale) + range(4, (i) => `<rect x="${220 + i * 510}" y="250" width="440" height="22" fill="${dark}"/>` + range(4, (k) => `<rect x="${250 + i * 510 + k * 100}" y="${272}" width="${36 + k * 8}" height="${150 + ((i + k) % 3) * 70}" rx="10" fill="${[blue, teal, mid, accent][(i + k) % 4]}"/>`)) + `<rect y="1000" width="${W}" height="90" fill="${mix(accent, "#ffffff", 0.45)}"/><rect x="150" y="1090" width="120" height="510" fill="${dark}"/><rect x="2130" y="1090" width="120" height="510" fill="${dark}"/><rect x="820" y="720" width="760" height="280" fill="${blue}"/><circle cx="1010" cy="860" r="80" fill="${pale}"/>`,
  /* harbour */ () => sky(mix(accent, "#ffffff", 0.72), pale) + `<rect y="1000" width="${W}" height="600" fill="${teal}"/>` + range(9, (i) => `<rect x="${(i * 311) % 2200}" y="${1080 + i * 52}" width="${260 + i * 34}" height="8" fill="#fff" opacity=".2"/>`) + `<path d="M300 900h1500l-170 210H470z" fill="${dark}"/>` + range(5, (i) => `<rect x="${470 + i * 230}" y="${700 + (i % 2) * 60}" width="200" height="${200 - (i % 2) * 60}" fill="${[blue, accent, mid, teal, blue][i]}"/>`) + `<path d="M1960 1000V330h60v90h300v36h-300v544z" fill="${mix(navy, "#ffffff", 0.3)}"/>`,
];
const svg = (i, w = W, h = H, label = true) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${SCENES[i]()}${label ? `<text x="${W / 2}" y="${H - 70}" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" fill="#fff" opacity=".9">Sample picture ${i + 1}, to be replaced</text>` : ""}</svg>`);

for (const d of ["public/photos", "public/video", "public/brand", "src/data"]) fs.mkdirSync(d, { recursive: true });
const list = [];
await Promise.all(SCENES.map(async (_, i) => {
  const name = `sample-0${i + 1}`, out = `public/photos/${name}.webp`;
  list[i] = { name, group: "sample", width: W, height: H, alt: { en: `Sample picture ${i + 1}`, fr: `Image d'exemple ${i + 1}`, ar: `صورة تجريبية ${i + 1}` } };
  if (todo(out)) { const png = await sharp(svg(i)).png().toBuffer(); await sharp(png).webp({ quality: 82 }).toFile(out); await sharp(png).resize(800).webp({ quality: 80 }).toFile(`public/photos/${name}-800.webp`); }
}));
if (!fs.existsSync("src/data/photos.json")) fs.writeFileSync("src/data/photos.json", JSON.stringify(list, null, 1) + "\n");

/* logo: the company name in the brand colour, only until the real files arrive */
const name = /^  name: "([^"]+)"/m.exec(brand)?.[1] ?? "Company";
const logo = (main, dot) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300"><circle cx="150" cy="150" r="96" fill="${dot}"/><path d="M96 170l54-70 54 70z" fill="${main}"/><text x="290" y="184" font-family="Arial, sans-serif" font-weight="700" font-size="${Math.min(108, Math.floor(1480 / name.length))}" fill="${main}">${name.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`);
for (const [f, m, d] of [["logo", navy, accent], ["logo-white", "#ffffff", accent]]) if (todo(`public/brand/${f}.png`)) await sharp(logo(m, d)).png().toFile(`public/brand/${f}.png`);

if (todo("public/brand/icon.png")) await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><circle cx="128" cy="128" r="124" fill="${accent}"/><path d="M58 156l70-92 70 92z" fill="${navy}"/></svg>`)).png().toFile("public/brand/icon.png");

/* films: a slow drift over a scene that ends where it began, so the loop has no visible restart */
const FILMS = { main: 2, work: 6, team: 0, place: 4 };
const ff = (a) => run("ffmpeg", ["-y", "-loglevel", "error", ...a]);
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? "/tmp", "sample-"));
try {
  for (const [film, scene] of Object.entries(FILMS)) {
    const v = `public/video/${film}`;
    if (!todo(`${v}-1080.mp4`)) continue;
    const still = path.join(tmp, `${film}.png`);
    await sharp(svg(scene, 4320, 2880, false)).png().toFile(still);
    const drift = (w, h, out, crf) => ff(["-loop", "1", "-framerate", "30", "-t", "8", "-i", still, "-vf", `crop=3840:${Math.round(3840 * h / w / 2) * 2}:x='(iw-ow)/2*(1+sin(2*PI*t/8))':y='(ih-oh)/2*(1+cos(2*PI*t/8)*0.5)',scale=${w}:${h},format=yuv420p`, "-c:v", "libx264", "-preset", "veryfast", "-crf", String(crf), "-movflags", "+faststart", "-an", out]);
    await Promise.all([drift(1920, 1080, `${v}-1080.mp4`, 25), drift(1280, 720, `${v}-720.mp4`, 26), drift(1920, 480, `public/video/band-${film}-1080.mp4`, 26)]);
    await ff(["-i", `${v}-1080.mp4`, "-frames:v", "1", "-q:v", "4", `${v}-poster.jpg`]);
    await ff(["-i", `public/video/band-${film}-1080.mp4`, "-frames:v", "1", "-q:v", "4", `public/video/band-${film}-poster.jpg`]);
  }
} catch (e) {
  console.error("ffmpeg is needed for the sample films (winget install Gyan.FFmpeg, or brew/apt install ffmpeg).\n" + (e.stderr || e.message));
  process.exitCode = 1;
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log("samples ready: public/photos, public/video, public/brand");
