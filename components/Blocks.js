import { tinaField } from "tinacms/dist/react";
import { TinaMarkdown } from "tinacms/dist/rich-text";
import { BASE, refSlug, imgSrc, FOCUS } from "../lib/base";
import { autoAlt } from "../lib/alt";

const tf = (o, f) => (o ? tinaField(o, f) || undefined : undefined);
const TL = { cruising: "Cruising", "performance cruising": "Performance cruising", "classic cruising": "Classic cruising", racing: "Racing", beach: "Beach and day sailing", power: "Power", trimaran: "Trimaran", "voyaging canoe": "Voyaging canoe", historic: "Historic" };
const n = (v, d = 2) => (v == null || v === "" ? "" : (+v).toLocaleString("en-NZ", { maximumFractionDigits: d }));
const years = (m) => (m.first_year && m.last_year ? (m.first_year === m.last_year ? `${m.first_year}` : `${m.first_year} to ${m.last_year}`) : m.first_year ? `From ${m.first_year}` : "");
const modelHref = (m) => `${BASE}/#m-${m.slug}`;

function Credit({ p }) {
  if (!p) return null;
  const parts = [];
  if (p.credit) parts.push(<span key="c">{p.credit}</span>);
  if (p.licence) parts.push(p.licence_url ? <a key="l" href={p.licence_url} rel="noopener">{p.licence}</a> : <span key="l">{p.licence}</span>);
  if (p.source_url) parts.push(<a key="s" href={p.source_url} rel="noopener">{/wikimedia/.test(p.source_url) ? "Wikimedia Commons" : "source"}</a>);
  if (!parts.length) return null;
  return <figcaption className="small muted">Photo: {parts.reduce((a, b, i) => (i ? [...a, ", ", b] : [b]), [])}</figcaption>;
}
// Fit: "whole" shows all of the photo, "fill" crops to the frame, "auto" crops only when the photo's shape is close to the frame's.
const nearShape = (r, box) => r / box > 0.75 && r / box < 1.35;
function autoFit(e) {
  const img = e.currentTarget, s = img.parentElement;
  if (!s || s.dataset.fit !== "auto" || !img.naturalWidth || !s.clientWidth || !s.clientHeight) return;
  const c = nearShape(img.naturalWidth / img.naturalHeight, s.clientWidth / s.clientHeight);
  s.classList.toggle("cover", c);
  img.style.objectPosition = c ? FOCUS[s.dataset.focus] || "" : "";
}
function Photo({ p, w = 960, alt = "", card, box = 0.8 }) {
  if (!p || !p.image) return null;
  const src = imgSrc(p.image, w, p.width);
  if (!card) return <img src={src} alt={alt} loading="lazy" data-tina-field={tf(p, "image")} />;
  const fit = p.fit === "whole" || p.fit === "fill" ? p.fit : "auto";
  const cover = fit === "fill" || (fit === "auto" && p.width && p.height && nearShape(p.width / p.height, box));
  return (
    <span className={`ph on${cover ? " cover" : ""}`} data-fit={fit} data-focus={p.focus || "center"} data-tina-field={tf(p, "image")}>
      <img className="bg" src={src} alt="" loading="lazy" />
      <img className="fg" src={src} alt={alt} loading="lazy" onLoad={fit === "auto" ? autoFit : undefined} style={cover && FOCUS[p.focus] ? { objectPosition: FOCUS[p.focus] } : undefined} />
    </span>
  );
}
function Card({ m }) {
  const p = (m.photos || [])[0];
  return (
    <article className="card">
      <a className="pic" href={modelHref(m)} tabIndex={-1} aria-hidden="true">
        {p ? <Photo p={p} w={500} card alt={p.alt || autoAlt(m)} /> : <span className="nophoto"><b>{m.name}</b></span>}
      </a>
      <div className="body">
        <span className="type">{TL[m.type] || m.type}</span>
        <h3><a href={modelHref(m)}>{m.name}</a></h3>
        <div className="kv">{years(m) && <span><b>{years(m)}</b></span>}{m.loa_m && <span><b>{n(m.loa_m)} m</b> long</span>}{m.beam_m && <span><b>{n(m.beam_m)} m</b> beam</span>}</div>
      </div>
    </article>
  );
}
const SPECS = [
  ["loa_m", "Length overall", (v) => `${n(v)} m`],
  ["beam_m", "Beam", (v) => `${n(v)} m`],
  ["draft_m", "Draft", (v) => `${n(v)} m`],
  ["displacement_kg", "Displacement", (v) => `${n(Math.round(v))} kg`],
  ["sail_area_m2", "Sail area", (v) => `${n(v, 1)} m²`],
  ["cabins", "Cabins", (v) => v],
  ["designer", "Designer", (v) => v],
  ["first_year", "First built", (v) => v],
];

export function Blocks({ page, data }) {
  const M = Object.fromEntries((data?.models || []).map((m) => [m.slug, m]));
  const B = Object.fromEntries((data?.brands || []).map((b) => [b.slug, b]));
  const model = (r) => M[refSlug(r)];
  return (
    <div className="page-blocks">
      {(page.blocks || []).filter(Boolean).map((b, i) => {
        const T = b.__typename ? b.__typename.replace(/^PageBlocks/, "") : b._template;
        const key = `${T}-${i}`;
        const H = b.heading ? <h2 data-tina-field={tf(b, "heading")}>{b.heading}</h2> : null;
        switch ((T || "").toLowerCase()) {
          case "hero":
            return (
              <div key={key} className="hero" data-tina-field={tf(b)}>
                <div className="wrap" style={{ paddingBottom: 34 }}>
                  <div>
                    <h1 data-tina-field={tf(b, "heading")}>{b.heading}</h1>
                    {b.text && <p data-tina-field={tf(b, "text")}>{b.text}</p>}
                  </div>
                  {b.image && (
                    <figure style={{ margin: 0 }}>
                      <img src={imgSrc(b.image, 1280)} alt={b.heading || ""} style={{ width: "100%", borderRadius: 12 }} data-tina-field={tf(b, "image")} />
                      {b.image_credit && <figcaption className="cap">Photo: {b.image_credit}</figcaption>}
                    </figure>
                  )}
                </div>
              </div>
            );
          case "brandheader": {
            const br = B[refSlug(b.brand)] || (typeof b.brand === "object" ? { ...b.brand, slug: refSlug(b.brand) } : null);
            if (!br) return <div key={key} className="band"><div className="wrap muted">Pick a brand for this header.</div></div>;
            const ms = (data?.models || []).filter((m) => m.brand === br.slug);
            const p = (br.photos || [])[0] || ms.map((m) => (m.photos || [])[0]).find(Boolean);
            return (
              <div key={key} className="mhead" data-tina-field={tf(b, "brand")}>
                <div className="wrap">
                  <div style={{ paddingBottom: 28 }}>
                    <h1>{br.name}</h1>
                    {br.full_name && br.full_name !== br.name && <p>{br.full_name}</p>}
                    {br.summary && <p className="bsum">{br.summary}</p>}
                    <div className="actions"><a className="btn ghost" href={`${BASE}/#b-${br.slug}`}>All {ms.length} models</a></div>
                  </div>
                  <div className="art">{p ? <div className="phero"><Photo p={p} w={960} alt={p.alt || `${br.name} catamaran`} card box={4 / 3} /></div> : <div className="phero"><span className="nophoto"><b>{br.name}</b></span></div>}</div>
                </div>
              </div>
            );
          }
          case "text":
            return (
              <div key={key} className="band">
                <div className="wrap rt">
                  {H}
                  <div data-tina-field={tf(b, "body")}><TinaMarkdown content={b.body} /></div>
                </div>
              </div>
            );
          case "gallery": {
            const m = model(b.model);
            const ps = [...((m && m.photos) || []), ...(b.photos || [])].filter((p) => p && p.image);
            return (
              <div key={key} className="band">
                <div className="wrap">
                  {H}
                  {ps.length ? (
                    <div className="gal">{ps.map((p, j) => <figure key={j}><Photo p={p} w={500} alt={p.alt || (m ? autoAlt(m) : "")} /><Credit p={p} /></figure>)}</div>
                  ) : <p className="muted" data-tina-field={tf(b, "photos")}>Pick a model or add photos.</p>}
                </div>
              </div>
            );
          }
          case "floorplan": {
            const m = model(b.model), L = (m && m.layout) || {};
            return (
              <div key={key} className="band plan" data-tina-field={tf(b, "model")}>
                <div className="wrap">
                  {H || (m && <h2>{m.name} floorplan</h2>)}
                  {!m && <p className="muted">Pick a model.</p>}
                  {L.plan_image && <figure style={{ margin: "0 0 12px" }}><img src={imgSrc(L.plan_image, 1280)} alt={`Floorplan of ${m.name}`} />{L.plan_credit && <figcaption className="small muted">Plan: {L.plan_credit}</figcaption>}</figure>}
                  {L.layout_url && <p><a className="btn" href={L.layout_url} rel="noopener">Open the official floorplan{L.layout_url_label ? `: ${L.layout_url_label}` : ""}</a></p>}
                  {m && !L.plan_image && !L.layout_url && <p className="muted">No floorplan recorded for this model yet.</p>}
                </div>
              </div>
            );
          }
          case "spectable":
          case "comparison": {
            const ms = (b.rows || []).map((r) => r && model(r.model)).filter(Boolean);
            const wide = T.toLowerCase() === "comparison";
            return (
              <div key={key} className="band" data-tina-field={tf(b, "rows")}>
                <div className="wrap">
                  {H}
                  {!ms.length ? <p className="muted">Add models to this table.</p> : (
                    <>
                      {wide && <div className="grid" style={{ marginBottom: 20 }}>{ms.map((m) => <Card key={m.slug} m={m} />)}</div>}
                      <div className="scroll">
                        <table>
                          <thead><tr><th>Measure</th>{ms.map((m) => <th key={m.slug}><a href={modelHref(m)}>{m.name}</a></th>)}</tr></thead>
                          <tbody>{SPECS.filter(([f]) => ms.some((m) => m[f] != null && m[f] !== "")).map(([f, l, fm]) => (
                            <tr key={f}><td>{l}</td>{ms.map((m) => <td key={m.slug}>{m[f] != null && m[f] !== "" ? fm(m[f]) : "Not yet sourced"}</td>)}</tr>
                          ))}</tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          }
          case "modelgrid": {
            const bs = refSlug(b.brand);
            const picked = (b.rows || []).map((r) => r && model(r.model)).filter(Boolean);
            const ms = picked.length ? picked : (data?.models || []).filter((m) => bs && m.brand === bs).sort((x, y) => (x.first_year || 9999) - (y.first_year || 9999));
            return (
              <div key={key} className="band" data-tina-field={tf(b)}>
                <div className="wrap">
                  {H}
                  {ms.length ? <div className="grid">{ms.map((m) => <Card key={m.slug} m={m} />)}</div> : <p className="muted">Pick a brand or some models.</p>}
                </div>
              </div>
            );
          }
          default:
            return null;
        }
      })}
    </div>
  );
}
