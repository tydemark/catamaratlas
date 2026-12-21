// Page titles, descriptions, search data (schema.org) and the sitemap, built from the content folder.
import fs from "node:fs";
import path from "node:path";
import { BASE, imgSrc } from "./base.js";
import { autoAlt, kindOf, metres, HOME_TITLE } from "./alt.js";

export const ORIGIN = process.env.NEXT_PUBLIC_SITE_ORIGIN || "https://tydemark.github.io";
const SITE = ORIGIN + BASE;
const read = (dir, id) => {
  const f = path.join(process.cwd(), "content", dir, `${id}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
};
const list = (dir) => fs.readdirSync(path.join(process.cwd(), "content", dir)).filter((f) => f.endsWith(".json")).sort().map((f) => f.replace(/\.json$/, ""));
const refSlug = (v) => (!v ? "" : String(v).replace(/^.*\//, "").replace(/\.json$/, ""));
const abs = (u, ow) => { u = imgSrc(u, 1280, ow); return /^https?:/.test(u) ? u : ORIGIN + u; };
const plain = (s) => String(s || "").replace(/\s+/g, " ").trim();
function clip(s, max = 160) {
  s = plain(s);
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const end = cut.lastIndexOf(". ");
  if (end > 70) return cut.slice(0, end + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "") + "…";
}
const firstSentence = (s) => (plain(s).match(/^.*?[.!?](?=\s|$)/) || [plain(s)])[0];
const settings = () => read("settings", "site") || {};
const siteName = () => settings().site_name || "Catamaratlas";
export const urls = {
  home: () => `${SITE}/`,
  model: (id) => `${SITE}/m/${id}/`,
  brand: (id) => `${SITE}/b/${id}/`,
  page: (id) => `${SITE}/p/${id}/`,
};
const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});
const photoList = (photos) => (photos || []).filter((p) => p && p.image);
const imageObj = (p, alt) => {
  const o = { "@type": "ImageObject", contentUrl: abs(p.image, p.width), url: abs(p.image, p.width), caption: p.alt || alt };
  if (p.credit) o.creditText = p.credit;
  if (p.width && p.height) { o.width = p.width; o.height = p.height; }
  return o;
};

function modelBits(m) {
  const b = read("brands", refSlug(m.brand)) || {};
  const brand = b.name || m.builder_key || m.builder || "";
  return { b, brand, kind: kindOf(m.type), alt: autoAlt(m, brand) };
}

export function modelSeo(id) {
  const m = read("models", id);
  if (!m) return null;
  const { brand, kind, alt } = modelBits(m);
  const len = metres(m.loa_m);
  let lead = `The ${m.name} is ${len ? `a ${len} ` : /^[aeiou]/.test(kind) ? "an " : "a "}${kind}${brand && brand !== m.name ? ` by ${brand}` : ""}${m.first_year ? `, first built in ${m.first_year}` : ""}.`;
  const hist = firstSentence(m.history);
  let description = hist && (lead + " " + hist).length <= 160 ? `${lead} ${hist}` : `${lead} Specs, layout, history and reviews.`;
  description = clip(description);
  const url = urls.model(id);
  const photos = photoList(m.photos);
  const P = (name, value, unitCode, unitText) => (value == null || value === "" ? null : { "@type": "PropertyValue", name, value, ...(unitCode ? { unitCode, unitText } : {}) });
  const props = [
    P("Length overall", m.loa_m, "MTR", "m"), P("Beam", m.beam_m, "MTR", "m"), P("Draft", m.draft_m, "MTR", "m"),
    P("Displacement", m.displacement_kg, "KGM", "kg"), P("Sail area", m.sail_area_m2, "MTK", "m²"),
    P("Cabins", m.cabins), P("First built", m.first_year), P("Last built", m.last_year),
    P("Designer", m.designer), P("Hulls built", m.hulls_built),
  ].filter(Boolean);
  const product = {
    "@type": "Product", "@id": `${url}#boat`, name: m.name, url, category: kind,
    description: clip(m.history || description, 500),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(m.builder || brand ? { manufacturer: { "@type": "Organization", name: m.builder || brand } } : {}),
    ...(photos.length ? { image: photos.map((p) => imageObj(p, alt)) } : {}),
    ...(props.length ? { additionalProperty: props } : {}),
  };
  const trail = [["Brands", urls.home()]];
  if (m.brand) trail.push([brand, urls.brand(refSlug(m.brand))]);
  trail.push([m.name, url]);
  return {
    title: `${m.name} ${kind}: specs and history`,
    description, canonical: url, image: photos[0] ? abs(photos[0].image, photos[0].width) : null, imageAlt: photos[0] ? photos[0].alt || alt : null,
    jsonld: { "@context": "https://schema.org", "@graph": [product, crumbs(trail)] },
  };
}

export function brandSeo(id) {
  const b = read("brands", id);
  if (!b) return null;
  const models = list("models").map((s) => [s, read("models", s)]).filter(([, m]) => refSlug(m.brand) === id);
  const n = models.length;
  const url = urls.brand(id);
  const description = clip(b.summary || `${b.name} catamarans: ${n} model${n === 1 ? "" : "s"} with specs, layouts and history.`);
  const photos = photoList(b.photos);
  const firstModelPhoto = models.map(([, m]) => photoList(m.photos)[0] && { p: photoList(m.photos)[0], m }).find(Boolean);
  const org = {
    "@type": "Organization", "@id": `${url}#builder`, name: b.full_name || b.name,
    ...(b.website ? { url: b.website } : {}), ...(b.founded ? { foundingDate: String(b.founded) } : {}),
    ...(b.country ? { address: { "@type": "PostalAddress", addressCountry: b.country } } : {}),
    ...(b.summary ? { description: plain(b.summary) } : {}),
  };
  const page = {
    "@type": "CollectionPage", "@id": url, url, name: `${b.name} catamarans`, about: { "@id": `${url}#builder` },
    ...(photos.length ? { image: photos.map((p) => imageObj(p, `${b.name} catamaran`)) } : {}),
    mainEntity: {
      "@type": "ItemList", numberOfItems: n,
      itemListElement: models.map(([s, m], i) => ({ "@type": "ListItem", position: i + 1, url: urls.model(s), name: m.name })),
    },
  };
  const img = photos[0] ? { src: abs(photos[0].image, photos[0].width), alt: photos[0].alt || `${b.name} catamaran` } : firstModelPhoto ? { src: abs(firstModelPhoto.p.image, firstModelPhoto.p.width), alt: firstModelPhoto.p.alt || autoAlt(firstModelPhoto.m, b.name) } : null;
  return {
    title: `${b.name} catamarans: ${n} model${n === 1 ? "" : "s"}`,
    description, canonical: url, image: img && img.src, imageAlt: img && img.alt,
    jsonld: { "@context": "https://schema.org", "@graph": [org, page, crumbs([["Brands", urls.home()], [b.name, url]])] },
  };
}

export function pageSeo(id) {
  const p = read("pages", id);
  if (!p) return null;
  const url = urls.page(id);
  const text = JSON.stringify(p.blocks || p.body || "").match(/"text":"([^"]{40,})"/);
  const description = clip(p.description || (text ? text[1] : `${p.title} on ${siteName()}.`));
  return { title: p.title, description, canonical: url, jsonld: { "@context": "https://schema.org", "@type": "WebPage", name: p.title, url } };
}

export function homeSeo() {
  const models = list("models").length, brands = list("brands").length;
  const description = `A guide to ${models} catamaran models from ${brands} builders, with specs, layouts, history and reviews, each linked to its source.`;
  return {
    title: HOME_TITLE, description, canonical: urls.home(),
    jsonld: { "@context": "https://schema.org", "@type": "WebSite", name: siteName(), url: urls.home(), description },
  };
}

const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function sitemapXml() {
  const entries = [{ loc: urls.home() }];
  for (const id of list("brands")) {
    const b = read("brands", id);
    entries.push({ loc: urls.brand(id), images: photoList(b.photos).map((p) => abs(p.image, p.width)) });
  }
  for (const id of list("models")) {
    const m = read("models", id);
    entries.push({ loc: urls.model(id), images: photoList(m.photos).map((p) => abs(p.image, p.width)) });
  }
  for (const id of list("pages")) entries.push({ loc: urls.page(id) });
  const body = entries.map((e) => `<url><loc>${x(e.loc)}</loc>${(e.images || []).map((i) => `<image:image><image:loc>${x(i)}</image:loc></image:image>`).join("")}</url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
}
