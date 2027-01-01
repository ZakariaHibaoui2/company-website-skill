/*
  Opens a new website project from the starter.
    node new-site.mjs <folder> --name "Company name" [--langs en,fr] [--staff en]
                      [--logo logo.png [--logo-white logo-white.png] [--icon icon.png]] [--main "#24408f" --accent "#9cbd3c"] [--no-install]
  Copies assets/starter, writes the name and the languages, installs the libraries, sets the colours and draws the stand-in pictures.
  The first language is the main one. Supported: en, fr, ar.
*/
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined; };
const stop = (m) => { console.error(m); process.exit(1); };
if (!argv[0] || argv[0].startsWith("--") || !opt("name")) stop('Usage: node new-site.mjs <folder> --name "Company name" [--langs en,fr] [--logo file] [--main "#…" --accent "#…"]');
const target = path.resolve(argv[0]), name = opt("name");
const langs = (opt("langs") ?? "en").split(",").map((l) => l.trim()), staff = opt("staff") ?? (langs[0] === "fr" ? "fr" : "en");
if (langs.some((l) => !["en", "fr", "ar"].includes(l))) stop("Languages with ready-made interface texts: en, fr, ar. For another one, start with these and follow references/languages.md.");
if (/onedrive|dropbox|icloud|google drive/i.test(target)) stop(`${target}\nis in a folder that syncs online. A project holds tens of thousands of small library files and a live database: choose a folder outside it.`);
if (fs.existsSync(target) && fs.readdirSync(target).length) stop(`${target} already holds files. Choose an empty folder.`);
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop(`Node ${process.versions.node} is too old: install 22.18 or later.`);
for (const f of ["logo", "logo-white", "icon"]) if (opt(f) && !fs.existsSync(opt(f))) stop(`File not found: ${opt(f)}`);

const starter = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "starter");
fs.cpSync(starter, target, { recursive: true });
const edit = (f, pairs) => { const p = path.join(target, f); let s = fs.readFileSync(p, "utf8"); for (const [a, b] of pairs) { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) stop(`${f}: "${a}" not found, the starter has changed.`); s = s.replaceAll(a, () => b); } fs.writeFileSync(p, s); };
const str = (s) => JSON.stringify(s).slice(1, -1);
edit("package.json", [[/"name": "[^"]+"/g, `"name": "${name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "company-website"}"`]]);
edit("src/site/brand.ts", [["Sample Company", str(name)], [/LANGS: readonly \[Locale, \.\.\.Locale\[\]\] = \[[^\]]*\]/g, `LANGS: readonly [Locale, ...Locale[]] = [${langs.map((l) => `"${l}"`).join(", ")}]`], [/staffLanguage: "(en|fr)" as/g, `staffLanguage: "${staff}" as`]]);
edit("src/site/business.ts", [["Sample Company", str(name)]]);
console.log(`Project created in ${target}`);

const run = (args) => spawnSync(process.execPath, args, { cwd: target, stdio: "inherit" }).status === 0;
const next = [];
if (argv.includes("--no-install")) next.push("npm install", "colours: node scripts/palette.mjs --logo <file>", "npm run samples -- --force");
else {
  if (spawnSync("npm install --prefer-offline --no-audit --no-fund --loglevel=error", { cwd: target, stdio: "inherit", shell: true }).status !== 0) stop("npm install failed (see above). Fix it, then run it again in the project.");
  const colours = opt("main") && opt("accent") ? ["--main", opt("main"), "--accent", opt("accent")] : opt("logo") ? ["--logo", path.resolve(opt("logo"))] : null;
  if (colours) run(["scripts/palette.mjs", ...colours]); else next.push("colours: node scripts/palette.mjs --logo <file>");
  run(["scripts/media/placeholders.mjs", "--force"]);
}
// the client's logo, as it is: only the size is read
if (opt("logo")) {
  const { createRequire } = await import("node:module");
  const put = (from, base) => { const ext = path.extname(from).toLowerCase(), f = `${base}${ext}`; fs.copyFileSync(from, path.join(target, "public/brand", f)); if (ext !== ".png") fs.rmSync(path.join(target, "public/brand", `${base}.png`), { force: true }); return `/brand/${f}`; };
  const src = put(opt("logo"), "logo"), white = opt("logo-white") && put(opt("logo-white"), "logo-white"), icon = opt("icon") && put(opt("icon"), "icon");
  let size = null; try { const m = await createRequire(path.join(target, "package.json"))("sharp")(opt("logo")).metadata(); size = [m.width, m.height]; } catch { next.push("logo: write its width and height in src/site/brand.ts"); }
  edit("src/site/brand.ts", [['src: "/brand/logo.png"', `src: "${src}"`], ...(size ? [["width: 1200, height: 300", `width: ${size[0]}, height: ${size[1]}`]] : []), ...(white ? [['white: "/brand/logo-white.png"', `white: "${white}"`]] : []), ...(icon ? [['icon: "/brand/icon.png"', `icon: "${icon}"`]] : [])]);
  if (!white) next.push("ask for the white version of the logo (dark footer, transparent header): the one in place is a stand-in");
  if (!icon) next.push("ask for the square emblem of the logo (browser tab): the one in place is a stand-in");
}
console.log(`\nNext: ${["fill in src/site (brand.ts first)", ...next, "npm run dev"].map((s) => `\n  - ${s}`).join("")}`);
