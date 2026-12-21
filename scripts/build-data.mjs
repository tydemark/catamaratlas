// Builds public/data.json, the file the browsing pages read, from the content folder.
import fs from "node:fs";
import path from "node:path";
import { sitemapXml } from "../lib/seo.js";
import { imageSize } from "./image-size.mjs";

const root = process.cwd();
const read = (dir) =>
  fs.readdirSync(path.join(root, dir))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => [f.replace(/\.json$/, ""), JSON.parse(fs.readFileSync(path.join(root, dir, f), "utf8"))]);

const refSlug = (v) => (!v ? "" : String(v).replace(/^.*\//, "").replace(/\.json$/, ""));
const listToDict = (a) =>
  Array.isArray(a) ? Object.fromEntries(a.filter((x) => x && x.field && x.url).map((x) => [x.field, x.url])) : a || {};

// Photos uploaded through the editor have no saved size; read it from the file so Automatic fit can judge the shape.
const sized = (photos) =>
  (photos || []).map((p) => {
    if (!p || !p.image || (p.width && p.height) || !/^\/(?!\/)/.test(p.image)) return p;
    const s = imageSize(path.join(root, "public", decodeURIComponent(p.image)));
    return s && s.width && s.height ? { ...p, width: s.width, height: s.height } : p;
  });

const brands = read("content/brands").map(([slug, b]) => ({ ...b, slug, photos: sized(b.photos), sources: b.sources || [] }));
const byBrand = Object.fromEntries(brands.map((b) => [b.slug, b]));
const models = read("content/models").map(([slug, m]) => {
  const out = { ...m, slug };
  out.brand = refSlug(m.brand);
  out.builder_key = m.builder_key || byBrand[out.brand]?.name || m.builder || "";
  out.sources = listToDict(m.sources);
  out.reviews = m.reviews || [];
  out.photos = sized(m.photos);
  if (m.layout) out.layout = { ...m.layout, sources: listToDict(m.layout.sources), versions: m.layout.versions || [] };
  for (const k of ["builder", "builder_country", "designer", "first_year", "last_year", "hulls_built", "loa_m", "beam_m", "draft_m", "displacement_kg", "sail_area_m2", "cabins", "notes"])
    if (!(k in out)) out[k] = null;
  if (!("history" in out)) out.history = "";
  if (!("layout" in out)) out.layout = null;
  return out;
});
const count = {};
for (const m of models) count[m.brand] = (count[m.brand] || 0) + 1;
for (const b of brands) b.count = count[b.slug] || 0;
const pageDocs = read("content/pages");
const pages = pageDocs.map(([slug, p]) => ({ slug, title: p.title, in_menu: !!p.in_menu }));

fs.mkdirSync(path.join(root, "public"), { recursive: true });
fs.writeFileSync(path.join(root, "public/data.json"), JSON.stringify({ brands, models }));
fs.writeFileSync(path.join(root, "lib/pages.json"), JSON.stringify(pages));
fs.writeFileSync(path.join(root, "public/sitemap.xml"), sitemapXml());
fs.writeFileSync(path.join(root, "public/pages-data.json"), JSON.stringify(Object.fromEntries(pageDocs)));
console.log(`data.json: ${models.length} models, ${brands.length} brands; ${pages.length} pages`);
