/*
  The client's photos, ready for the site.
    node scripts/media/photos.mjs <folder>                 every JPG, PNG, WebP or TIFF inside, sub-folders included (a sub-folder = a group)
    … --only team,site-12                                  names containing one of these words
    … --drop-samples                                       removes the drawn stand-ins once nothing uses them
  For each photo: public/photos/<name>.webp (2400 px at most, never enlarged) and <name>-800.webp, plus an entry in src/data/photos.json.
  Then look at data/contact-sheet.jpg and write `alt` (what the picture shows, in each language) in photos.json. Originals are not touched.
*/
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const [dir] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const LIST = "src/data/photos.json", OUT = "public/photos";
const list = JSON.parse(fs.readFileSync(LIST, "utf8"));

if (process.argv.includes("--drop-samples")) {
  const used = fs.readdirSync("src/site", { recursive: true }).filter((f) => /\.ts$/.test(f)).map((f) => fs.readFileSync(path.join("src/site", f), "utf8")).join("\n");
  const busy = list.filter((p) => p.group === "sample" && used.includes(`"${p.name}"`)).map((p) => p.name);
  if (busy.length) { console.error(`Still used in src/site: ${busy.join(", ")}. Replace them first (and in the staff area, for products, projects and articles).`); process.exit(1); }
  for (const p of list.filter((x) => x.group === "sample")) for (const s of ["", "-800"]) fs.rmSync(path.join(OUT, `${p.name}${s}.webp`), { force: true });
  fs.writeFileSync(LIST, JSON.stringify(list.filter((p) => p.group !== "sample"), null, 1) + "\n");
  console.log("Stand-ins removed."); process.exit(0);
}
if (!dir || !fs.existsSync(dir)) { console.error("Which folder? node scripts/media/photos.mjs <folder with the client's photos>"); process.exit(1); }

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/whatsapp[ -]image/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const files = fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && /\.(jpe?g|png|webp|tiff?)$/i.test(e.name)).map((e) => path.join(e.parentPath, e.name)).sort();
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync("data", { recursive: true });

const taken = new Set(), made = [], small = [];
const jobs = files.map((f) => {
  const group = slug(path.relative(dir, path.dirname(f))) || "photos", base = slug(path.basename(f, path.extname(f))) || "photo";
  let name = group === "photos" ? base : `${group}-${base}`, n = 2; while (taken.has(name)) name = `${name.replace(/-\d+$/, "")}-${n++}`;
  taken.add(name); return { f, group, name };
}).filter((j) => !only || only.some((w) => j.name.includes(w)));

const work = async () => {
  for (let j; (j = jobs.shift()); ) {
    const big = await sharp(j.f).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 88, smartSubsample: true }).toFile(path.join(OUT, `${j.name}.webp`));
    await sharp(j.f).rotate().resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 82, smartSubsample: true }).toFile(path.join(OUT, `${j.name}-800.webp`));
    if (big.width < 1200) small.push(`${j.name} (${big.width} px wide)`);
    made.push({ name: j.name, group: j.group, width: big.width, height: big.height });
  }
};
await Promise.all([work(), work(), work()]);
made.sort((a, b) => a.name.localeCompare(b.name));
for (const m of made) { const old = list.find((p) => p.name === m.name); if (old) Object.assign(old, m); else list.push({ ...m, alt: {} }); }
fs.writeFileSync(LIST, JSON.stringify(list, null, 1) + "\n");

// one look at everything, with the names to use in src/site
const C = 300, B = 26, cols = 6, rows = Math.ceil(made.length / cols), cut = made.slice(0, 120);
const cells = await Promise.all(cut.map(async (m, i) => ({ input: await sharp(path.join(OUT, `${m.name}-800.webp`)).resize(C - 8, C - B - 8, { fit: "cover" }).extend({ bottom: B, background: "#fff" })
  .composite([{ input: Buffer.from(`<svg width="${C - 8}" height="${B}"><text x="4" y="18" font-size="13" font-family="Arial">${m.name.slice(0, 40)}</text></svg>`), gravity: "south" }]).png().toBuffer(), left: (i % cols) * C + 4, top: Math.floor(i / cols) * C + 4 })));
if (made.length) await sharp({ create: { width: cols * C, height: Math.min(rows, 20) * C, channels: 3, background: "#ddd" } }).composite(cells).jpeg({ quality: 82 }).toFile("data/contact-sheet.jpg");
console.log(`${made.length} photos ready. Look at data/contact-sheet.jpg, then write their alt texts in ${LIST}.`);
if (small.length) console.log(`Too small for a full-width place, use them in cards: ${small.join(", ")}`);
