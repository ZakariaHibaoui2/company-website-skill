/*
  A silent loop from the client's film: the cuts dissolve into each other and the end dissolves into the start, so no restart shows.
    node scripts/media/film.mjs <source.mp4> --name main --cut 12-16.5,31-35
      --crop w:h:x:y     keep only this part of the picture (to leave out a burned-in logo or a caption)
      --slow 1.5         slow motion, 1.5 times longer
      --band 30          also a strip 1920×480 for page titles, taken 30% down from the top (0 to 100)
      --band-only 30     only the strip
      --join 0.6         seconds of each dissolve
  Files go to public/video. Sizes above the source are not made: enlarging a film does not add detail. Needs ffmpeg.
  Choose shots that move slowly, 3 to 6 seconds each, 8 to 20 seconds in all, without readable text or a recognisable face that did not agree.
*/
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : d; };
const src = argv[0], name = opt("name"), OUT = "public/video";
const cuts = (opt("cut") ?? "").split(",").filter(Boolean).map((c) => c.split("-").map(Number));
if (!src || !fs.existsSync(src) || !name || !cuts.length || cuts.some(([a, b]) => !(b > a))) { console.error("Usage: node scripts/media/film.mjs <source.mp4> --name main --cut 12-16.5,31-35   (see the top of the file)"); process.exit(1); }
if (!/^[a-z0-9-]+$/.test(name)) { console.error("Name: small letters, digits and hyphens."); process.exit(1); }
if (spawnSync("ffmpeg", ["-version"]).status !== 0) { console.error("ffmpeg is not installed (https://ffmpeg.org)."); process.exit(1); }

const X = Number(opt("join", 0.6)), slow = Number(opt("slow", 1)), crop = opt("crop"), FPS = 30;
const lens = cuts.map(([a, b]) => (b - a) * slow);
if (lens.some((l) => l <= X * 2 + 0.2)) { console.error(`Each shot must last more than ${(X * 2 + 0.2) / slow} seconds.`); process.exit(1); }
const run = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, SVT_LOG: "1" } });
const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", src], { encoding: "utf8" })).streams[0];
const srcW = crop ? Number(crop.split(":")[0]) : probe.width, srcH = crop ? Number(crop.split(":")[1]) : probe.height;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "film-")), master = path.join(tmp, "master.mp4");
fs.mkdirSync(OUT, { recursive: true });

// 1. shots, dissolved into each other, then the end over the beginning
const inputs = cuts.flatMap(([a, b]) => ["-ss", String(a), "-t", String(b - a), "-i", src]);
const prep = cuts.map((_, i) => `[${i}:v]${crop ? `crop=${crop},` : ""}setpts=${slow}*(PTS-STARTPTS),${slow > 1 ? `minterpolate=fps=${FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,` : `fps=${FPS},`}settb=AVTB,format=yuv420p,setsar=1[s${i}]`);
let last = "s0", total = lens[0]; const joins = [];
for (let i = 1; i < cuts.length; i++) { joins.push(`[${last}][s${i}]xfade=transition=fade:duration=${X}:offset=${(total - X).toFixed(3)}[j${i}]`); last = `j${i}`; total += lens[i] - X; }
const loop = [`[${last}]split[p][q]`, `[p]trim=${X}:${total.toFixed(3)},setpts=PTS-STARTPTS[a]`, `[q]trim=0:${X},setpts=PTS-STARTPTS[b]`, `[a][b]xfade=transition=fade:duration=${X}:offset=${(total - 2 * X).toFixed(3)}[out]`];
run([...inputs, "-filter_complex", [...prep, ...joins, ...loop].join(";"), "-map", "[out]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", master]);
const seconds = total - X, made = [];
let av1 = false;

// 2. the sizes the site asks for
const H264 = (crf, max) => ["-an", "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-maxrate", max, "-bufsize", `${parseInt(max) * 2}M`, "-g", "60", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
const fill = (w, h) => `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h}`;
const out = (f) => { made.push(f); return path.join(OUT, f); };
const strip = opt("band", opt("band-only"));
if (!argv.includes("--band-only")) {
  run(["-i", master, "-vf", fill(1280, 720), ...H264(24, "3M"), out(`${name}-720.mp4`)]);
  run(["-i", master, "-vf", fill(1920, 1080), ...H264(22, "7M"), out(`${name}-1080.mp4`)]);
  run(["-i", master, "-vf", fill(1920, 1080), "-frames:v", "1", "-q:v", "3", out(`${name}-poster.jpg`)]);
  if (srcW >= 3200) {
    run(["-i", master, "-vf", fill(3840, 2160), ...H264(24, "24M"), out(`${name}-2160.mp4`)]);
    run(["-i", master, "-vf", fill(3840, 2160), "-an", "-c:v", "libsvtav1", "-preset", "6", "-crf", "34", "-g", "120", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out(`${name}-2160.av1.mp4`)]);
    const size = (f) => fs.statSync(path.join(OUT, f)).size;
    if (size(`${name}-2160.av1.mp4`) > size(`${name}-2160.mp4`) * 0.9) fs.rmSync(path.join(OUT, made.pop())); else av1 = true;   // kept only when it is really lighter
  }
}
if (strip != null) {
  const y = Math.min(1, Math.max(0, Number(strip) / 100)), f = `scale=1920:-2:flags=lanczos,crop=1920:480:0:(ih-480)*${y}`;
  run(["-i", master, "-vf", f, ...H264(25, "2M"), out(`band-${name}-1080.mp4`)]);
  run(["-i", master, "-vf", f, "-frames:v", "1", "-q:v", "4", out(`band-${name}-poster.jpg`)]);
}
fs.rmSync(tmp, { recursive: true, force: true });

const info = [srcW >= 3200 && !argv.includes("--band-only") && `uhd: true${av1 ? ", av1: true" : ""}`, strip != null && "band: true"].filter(Boolean).join(", ");
console.log(`${name}: loop of ${seconds.toFixed(1)} s`);
for (const f of made) console.log(`  ${f.padEnd(28)} ${(fs.statSync(path.join(OUT, f)).size / 1e6).toFixed(2)} MB`);
console.log(`\nIn src/site/media.ts, FILMS:  ${/-/.test(name) ? `"${name}"` : name}: { ${info} },`);
if (srcW < 1900) console.log(`Note: the source is only ${srcW}×${srcH}. It will look soft on a full screen; ask the client for the original file.`);
