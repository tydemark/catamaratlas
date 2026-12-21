import Head from "next/head";
import { tinaField } from "tinacms/dist/react";
import { BASE } from "../lib/base";

const FONT_AXES = {
  Archivo: "Archivo:wdth,wght@100..125,500..800",
  Inter: "Inter:wght@400;500;600;700",
  Fraunces: "Fraunces:wght@500..800",
  "DM Serif Display": "DM+Serif+Display",
  "Space Grotesk": "Space+Grotesk:wght@500..700",
  "Playfair Display": "Playfair+Display:wght@500..800",
  "Source Sans 3": "Source+Sans+3:wght@400;600",
  "IBM Plex Sans": "IBM+Plex+Sans:wght@400;500;600",
  Lora: "Lora:wght@400;600",
  "Nunito Sans": "Nunito+Sans:wght@400;600",
};
const DEFAULT = { sea: "#0b4a5a", sea2: "#0e6478", accent: "#ff5a36", ink: "#10222b", background: "#ffffff" };
const PAD = { compact: "22px", normal: "34px", roomy: "52px" };
const GAP = { compact: "12px", normal: "16px", roomy: "24px" };

export function themeCss(s) {
  const c = (s && s.colours) || {}, t = (s && s.type) || {}, l = (s && s.layout) || {};
  const v = [];
  const col = (k, css) => { if (c[k] && c[k].toLowerCase() !== DEFAULT[k]) v.push(`${css}:${c[k]}`); };
  col("sea", "--sea"); col("sea2", "--sea2"); col("ink", "--ink"); col("background", "--bg");
  if (c.accent && c.accent.toLowerCase() !== DEFAULT.accent) v.push(`--acc:${c.accent}`, `--acc-ink:${c.accent}`);
  if (t.heading_font) v.push(`--font-head:'${t.heading_font}'`);
  if (t.body_font) v.push(`--font-body:'${t.body_font}'`);
  if (t.base_size) v.push(`--base-size:${t.base_size}px`);
  if (l.spacing) v.push(`--band-pad:${PAD[l.spacing] || PAD.normal}`, `--gap:${GAP[l.spacing] || GAP.normal}`);
  if (l.radius != null) v.push(`--radius:${l.radius}px`);
  if (l.card_shape) v.push(`--card-ratio:${l.card_shape}`);
  if (l.columns_min) v.push(`--card-min:${l.columns_min}px`);
  return `:root{${v.join(";")}}`;
}
function fontHref(s) {
  const t = (s && s.type) || {};
  const fams = [...new Set(["Archivo", "Inter", t.heading_font, t.body_font].filter(Boolean))].map((f) => FONT_AXES[f]).filter(Boolean);
  return `https://fonts.googleapis.com/css2?${fams.map((f) => "family=" + f).join("&")}&display=swap`;
}

const NAV = [["browse", "Brands"], ["models", "All models"], ["timeline", "Timeline"], ["contribute", "Contribute"], ["queue", "Review queue"], ["sources", "Sources"]];

export function Chrome({ settings, menuPages = [], spa, title, seo, children }) {
  const s = settings || {};
  const name = s.site_name || "Catamaratlas";
  const t = (seo && seo.title) || title;
  const full = t ? `${t} · ${name}` : name;
  const h = (r) => (spa ? `#${r}` : `${BASE}/#${r}`);
  return (
    <>
      <Head>
        <title>{full}</title>
        <meta name="description" content={(seo && seo.description) || "A guide to catamaran models by builder, with specs, layouts, history and reviews."} />
        {seo && seo.canonical && <link rel="canonical" href={seo.canonical} />}
        <meta property="og:site_name" content={name} />
        <meta property="og:title" content={t || name} />
        {seo && seo.description && <meta property="og:description" content={seo.description} />}
        {seo && seo.canonical && <meta property="og:url" content={seo.canonical} />}
        <meta property="og:type" content="website" />
        {seo && seo.image && <meta property="og:image" content={seo.image} />}
        {seo && seo.imageAlt && <meta property="og:image:alt" content={seo.imageAlt} />}
        <meta name="twitter:card" content={seo && seo.image ? "summary_large_image" : "summary"} />
        {seo && seo.jsonld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seo.jsonld).replace(/</g, "\\u003c") }} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href={fontHref(s)} />
        <link rel="stylesheet" href={`${BASE}/site.css`} />
      </Head>
      <style dangerouslySetInnerHTML={{ __html: themeCss(s) }} />
      <header>
        <div className="wrap">
          <a className="brand" href={h("browse")} data-tina-field={tinaField(s, "site_name") || undefined}>
            <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true"><path d="M17 1v14M17 2 L29 14 H17Z" fill="#fff" /><path d="M2 16h30l-3 4H5z" fill="var(--acc)" /></svg>
            {s.site_name || "Catamaratlas"}
          </a>
          <nav aria-label="Main">
            {NAV.map(([r, l]) => (
              <a key={r} href={h(r)} data-r={r}>{l}</a>
            ))}
            {menuPages.map((p) => (
              <a key={p.slug} href={`${BASE}/p/?id=${encodeURIComponent(p.slug)}`}>{p.title}</a>
            ))}
          </nav>
          <div className="sitesearch" role="search">
            <input id="siteq" type="search" placeholder="Search brands and models" aria-label="Search brands and models" autoComplete="off"
              role="combobox" aria-expanded="false" aria-controls="siteqList" aria-autocomplete="list" data-base={BASE} />
            <ul id="siteqList" role="listbox" aria-label="Search results" hidden></ul>
          </div>
          <a className="cmpbtn" href={h("compare")} id="cmpN">Compare (0)</a>
        </div>
      </header>
      {children}
      <script src={`${BASE}/search.js`} defer />
      <footer>
        <div className="wrap" data-tina-field={tinaField(s, "footer") || undefined}>
          {s.footer} <a href={h("sources")}>Sources</a>
        </div>
      </footer>
    </>
  );
}
