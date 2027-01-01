/*
  Copies one part of the starter, with everything it depends on, into a Next.js project that already exists.
    node parts.mjs                                lists the parts
    node parts.mjs quote                          lists its files and libraries
    node parts.mjs quote board --to <project>     copies them; a file that is already there is never replaced
  The rest is described in references/adapting.md, "Adding one part to an existing site".
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const S = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "starter");
const at = (p) => path.join(S, p), slash = (p) => p.replaceAll("\\", "/");
const all = (d) => fs.readdirSync(at(d), { recursive: true }).map((f) => slash(path.join(d, f))).filter((f) => fs.statSync(at(f)).isFile());
const PARTS = {
  quote: { what: "quote form in three steps, its endpoint, storage, e-mail", roots: ["src/components/forms/quote-form.tsx", "src/components/forms/contact-form.tsx", "src/components/forms/callback-form.tsx", "src/app/api/leads/route.ts"] },
  board: { what: "staff area: sign-in, live board, content, accounts", roots: [...all("src/app/admin"), ...all("src/app/api/admin"), "src/app/photos/[file]/route.ts", "scripts/staff.mjs"] },
  transitions: { what: "smooth change from page to page, smooth scrolling", roots: all("src/components/fx").concat("src/components/providers/smooth-scroll.tsx") },
  films: { what: "silent looping films and the tool that prepares them", roots: ["src/components/site/loop-video.tsx", "scripts/media/film.mjs"] },
  palette: { what: "colours from a logo, with their contrast", roots: ["scripts/palette.mjs", "src/site/theme.css"] },
};
const argv = process.argv.slice(2), i = argv.indexOf("--to"), to = i >= 0 ? argv[i + 1] : null, names = argv.filter((a, k) => !a.startsWith("--") && !(i >= 0 && k === i + 1));
if (!names.length) { for (const [n, p] of Object.entries(PARTS)) console.log(`${n.padEnd(12)} ${p.what}`); process.exit(0); }
for (const n of names) if (!PARTS[n]) { console.error(`No part called "${n}". Parts: ${Object.keys(PARTS).join(", ")}`); process.exit(1); }

const find = (from, s) => { const b = s.startsWith("@/") ? `src/${s.slice(2)}` : s.startsWith(".") ? slash(path.join(path.dirname(from), s)) : null; return b && ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((e) => b + e).find((f) => fs.existsSync(at(f)) && fs.statSync(at(f)).isFile()); };
const files = new Set(), libs = new Set(), queue = names.flatMap((n) => PARTS[n].roots);
while (queue.length) {
  const f = queue.pop(); if (files.has(f)) continue; files.add(f);
  if (!/\.(tsx?|mjs|css)$/.test(f)) continue;
  for (const [, s] of fs.readFileSync(at(f), "utf8").matchAll(/(?:from|import|@import)\s*\(?\s*"([^"\s]+)"/g)) {
    const r = find(f, s); if (r) queue.push(r); else if (!/^(node:|\.|@\/)/.test(s)) libs.add(s.split("/").slice(0, s[0] === "@" ? 2 : 1).join("/"));
  }
}
const have = JSON.parse(fs.readFileSync(at("package.json"), "utf8")), versions = { ...have.devDependencies, ...have.dependencies };
const target = to && JSON.parse(fs.readFileSync(path.join(to, "package.json"), "utf8")), present = { ...target?.devDependencies, ...target?.dependencies };
const need = [...libs].filter((l) => versions[l] && !present[l]).map((l) => `${l}@${versions[l]}`).sort();
if (!to) console.log([...files].sort().join("\n"));
else {
  const flat = !fs.existsSync(path.join(to, "src")), kept = [];   // a project with app/ at its root has no src folder
  for (const f of files) {
    const name = flat ? f.replace(/^src\//, "") : f, d = path.join(to, name);
    if (fs.existsSync(d)) { kept.push(name); continue; }
    fs.mkdirSync(path.dirname(d), { recursive: true });
    if (f === "src/data/photos.json") fs.writeFileSync(d, "[]\n");   // the starter's stand-in pictures stay behind
    else if (flat && f.startsWith("scripts/")) fs.writeFileSync(d, fs.readFileSync(at(f), "utf8").replaceAll('"src/', '"').replaceAll('"../src/', '"../'));
    else fs.copyFileSync(at(f), d);
  }
  console.log(`${files.size - kept.length} files copied to ${path.resolve(to)}.`);
  if (names.includes("quote")) {
    const css = path.join(to, flat ? "app" : "src/app", "forms.css");
    if (!fs.existsSync(css)) fs.copyFileSync(path.join(S, "..", "parts", "forms.css"), css);
    console.log("Styles of the forms: app/forms.css. Import it in the main style sheet and give it the site's colours.");
  }
  const ts = path.join(to, "tsconfig.json"), alias = `"@/*": ["./${flat ? "" : "src/"}*"]`;
  if (!fs.existsSync(ts) || !fs.readFileSync(ts, "utf8").includes('"@/*"')) console.log(`Add to tsconfig.json, compilerOptions:  "paths": { ${alias} }`);
  if (kept.length) console.log(`Already there, not replaced (compare by hand):\n  ${kept.join("\n  ")}`);
}
const types = [...libs].map((l) => `@types/${l.replace(/^@(.+)\/(.+)$/, "$1__$2")}`).filter((l) => versions[l] && !present[l]).map((l) => `${l}@${versions[l]}`);
const cmd = (list, dev = "") => `npm install ${dev}${list.map((n) => `"${n}"`).join(" ")}`;
console.log(`\nLibraries to install:${need.length + types.length ? "" : " none"}`);
if (need.length) console.log(`  ${cmd(need)}`);
if (types.length) console.log(`  ${cmd(types, "--save-dev ")}`);
