import React from "react";
import { defineConfig, useCMS } from "tinacms";

// Add photos box at the top of each model's form. Photos dropped here are uploaded and added to the end
// of Photos, with their size read from the file and the crop set to keep the hulls in view. The box also
// opens the media library, and lists the photos on the model's brand page so one can be reused with a click.
const h = React.createElement;
function readSize(file: File): Promise<{ w: number; h: number } | null> {
  return new Promise((done) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { done({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { done(null); URL.revokeObjectURL(url); };
    img.src = url;
  });
}
function PhotoDrop(props: any) {
  const cms: any = useCMS();
  const [over, setOver] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState("");
  const pick = React.useRef<HTMLInputElement>(null);
  const plural = (n: number) => `${n} photo${n === 1 ? "" : "s"}`;
  const values = () => props.form.getState().values || {};
  const has = (image: string) => (values().photos || []).some((p: any) => p && p.image === image);
  function append(list: any[]) {
    const fresh = list.filter((p) => p && p.image && !has(p.image));
    if (fresh.length) props.form.change("photos", [...(values().photos || []), ...fresh]);
    return fresh.length;
  }
  // Photos already on this model's brand page, so one can be reused here without uploading it again.
  const brandRef = String(values().brand || "");
  const brandFile = brandRef.replace(/^.*\//, "");
  const [brandPhotos, setBrandPhotos] = React.useState<any[]>([]);
  const [brandName, setBrandName] = React.useState("");
  const [, bump] = React.useState(0);
  React.useEffect(() => {
    let live = true;
    setBrandPhotos([]);
    if (!brandFile) return;
    const keys = "image credit alt licence licence_url source_url fit focus commons_file width height";
    cms.api.tina.request(`query($p: String!) { brand(relativePath: $p) { name photos { ${keys} } } }`, { variables: { p: brandFile } })
      .then((r: any) => { if (live) { setBrandName(r?.brand?.name || ""); setBrandPhotos((r?.brand?.photos || []).filter((x: any) => x && x.image)); } })
      .catch(() => {});
    return () => { live = false; };
  }, [brandFile]);
  const base = (typeof window !== "undefined" ? window.location.pathname.split("/admin")[0] : "") || "";
  const thumb = (src: string) => (/^\/(?!\/)/.test(src) ? base + src : src);
  function reuse(p: any) {
    const copy: any = {};
    for (const [k, v] of Object.entries(p)) if (v !== null && v !== undefined && v !== "" && !k.startsWith("_")) copy[k] = v;
    setMsg(append([copy]) ? "Added to the end of Photos. Press Save to publish." : "That photo is already in Photos.");
    bump((n) => n + 1);
  }
  function library() {
    cms.media.open({
      allowDelete: false, directory: "",
      onSelect: (media: any) => {
        const image = typeof cms.media?.store?.parse === "function" ? cms.media.store.parse(media) : media.src;
        setMsg(append([{ image, fit: "auto", focus: "hull" }]) ? "Added to the end of Photos. Press Save to publish." : "That photo is already in Photos.");
      },
    });
  }
  async function add(list: FileList | null) {
    const files = Array.from(list || []).filter((f) => /^image\//.test(f.type));
    if (!files.length) { setMsg("Drop JPEG, PNG or WebP photos."); return; }
    setBusy(true);
    setMsg(`Uploading ${plural(files.length)}…`);
    const added: any[] = [];
    for (const file of files) {
      try {
        const size = await readSize(file);
        const [media] = await cms.media.persist([{ directory: "", file }]);
        if (!media) continue;
        const image = typeof cms.media?.store?.parse === "function" ? cms.media.store.parse(media) : media.src;
        added.push({ image, fit: "auto", focus: "hull", ...(size ? { width: size.w, height: size.h } : {}) });
      } catch (e) { /* skipped; counted below */ }
    }
    if (added.length) append(added);
    setBusy(false);
    const missed = files.length - added.length;
    setMsg(added.length
      ? `Added ${plural(added.length)} to the end of Photos.${missed ? ` ${plural(missed)} did not upload.` : ""} Press Save to publish.`
      : "The upload did not go through. Try again, or add the photo under Photos.");
  }
  return h("div", { style: { marginBottom: 24 } },
    h("div", {
      role: "button", tabIndex: 0,
      onClick: () => !busy && pick.current && pick.current.click(),
      onKeyDown: (e: any) => { if ((e.key === "Enter" || e.key === " ") && !busy && pick.current) { e.preventDefault(); pick.current.click(); } },
      onDragOver: (e: any) => { e.preventDefault(); setOver(true); },
      onDragLeave: () => setOver(false),
      onDrop: (e: any) => { e.preventDefault(); setOver(false); if (!busy) add(e.dataTransfer.files); },
      style: {
        border: `2px dashed ${over ? "#0e6478" : "#9bb5bb"}`, borderRadius: 10, padding: "28px 16px", textAlign: "center",
        background: over ? "#e6f2f4" : "#f6fafb", cursor: busy ? "wait" : "pointer", color: "#10222b", fontSize: 15, lineHeight: 1.4,
      },
    },
      h("strong", { style: { display: "block", fontSize: 16, marginBottom: 4 } }, busy ? "Uploading…" : "Drop photos here"),
      "or click to choose. You can add several at once.",
    ),
    h("input", { ref: pick, type: "file", accept: "image/*", multiple: true, style: { display: "none" }, onChange: (e: any) => { add(e.target.files); e.target.value = ""; } }),
    h("button", {
      type: "button", onClick: library,
      style: { marginTop: 10, padding: "8px 14px", borderRadius: 8, border: "1px solid #9bb5bb", background: "#fff", color: "#0e6478", fontSize: 14, cursor: "pointer" },
    }, "Choose from uploaded photos"),
    brandPhotos.length ? h("div", { style: { marginTop: 16 } },
      h("strong", { style: { display: "block", fontSize: 14, marginBottom: 6, color: "#10222b" } }, `On the ${brandName || "brand"} page`),
      h("p", { style: { margin: "0 0 8px", fontSize: 13, color: "#33505a" } }, "Click a photo to add it to this model."),
      h("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 } },
        ...brandPhotos.map((p: any, i: number) => {
          const done = has(p.image);
          return h("button", {
            key: i, type: "button", disabled: done, onClick: () => reuse(p), title: done ? "Already in Photos" : "Add to this model",
            style: { position: "relative", width: 96, height: 72, padding: 0, border: `2px solid ${done ? "#0e6478" : "#d3e0e3"}`, borderRadius: 8, overflow: "hidden", background: "#eef4f5", cursor: done ? "default" : "pointer" },
          },
            h("img", { src: thumb(p.image), alt: p.alt || "", style: { width: "100%", height: "100%", objectFit: "cover", opacity: done ? 0.55 : 1 } }),
            done ? h("span", { style: { position: "absolute", left: 4, bottom: 4, fontSize: 11, background: "#0e6478", color: "#fff", borderRadius: 4, padding: "1px 5px" } }, "Added") : null,
          );
        }),
      ),
    ) : null,
    msg ? h("p", { style: { margin: "8px 0 0", fontSize: 14, color: "#33505a" } }, msg) : null,
  );
}

const branch =
  process.env.GITHUB_BRANCH ||
  process.env.GITHUB_REF_NAME ||
  "main";

const TYPES = [
  { value: "cruising", label: "Cruising" },
  { value: "performance cruising", label: "Performance cruising" },
  { value: "classic cruising", label: "Classic cruising" },
  { value: "racing", label: "Racing" },
  { value: "beach", label: "Beach and day sailing" },
  { value: "power", label: "Power" },
  { value: "trimaran", label: "Trimaran" },
  { value: "voyaging canoe", label: "Voyaging canoe" },
  { value: "historic", label: "Historic" },
];

// One photo, used on models, brands and page galleries.
const photoFields = [
  { type: "image", name: "image", label: "Photo", description: "Upload a photo, or paste its web address." },
  { type: "string", name: "credit", label: "Photographer or owner", description: "Optional. Shown under the photo when filled in." },
  { type: "string", name: "alt", label: "Alt text", description: "Optional. Leave blank and the site writes one from the model's details, such as Lagoon 500 sailing catamaran by Lagoon, 15.5 m, launched 2006." },
  { type: "string", name: "licence", label: "Licence", description: "Optional. Shown with the credit when filled in." },
  { type: "string", name: "licence_url", label: "Licence link" },
  { type: "string", name: "source_url", label: "Where the photo came from" },
  {
    type: "string", name: "fit", label: "Fit", description: "Applies everywhere the photo appears: cards, model pages and brand pages.",
    options: [
      { value: "auto", label: "Automatic (crops only when the shapes are close)" },
      { value: "whole", label: "Show the whole photo" },
      { value: "fill", label: "Fill the frame (crops the edges)" },
    ],
  },
  {
    type: "string", name: "focus", label: "Keep in view when cropped",
    options: [
      { value: "top", label: "Top" },
      { value: "center", label: "Middle" },
      { value: "hull", label: "Lower half (the hulls)" },
      { value: "bottom", label: "Bottom" },
    ],
  },
  { type: "string", name: "commons_file", label: "Wikimedia Commons file name", description: "Filled in for Commons photos so the site can load the right size. Leave blank for your own photos." },
  { type: "number", name: "width", label: "Original width (px)" },
  { type: "number", name: "height", label: "Original height (px)" },
];
const photoList = (name = "photos", label = "Photos", description = "The first photo is the main one. Drag to reorder.") => ({
  type: "object", name, label, list: true,
  description,
  ui: { itemProps: (i: any) => ({ label: i?.credit ? `Photo by ${i.credit}` : "Photo" }) },
  fields: photoFields,
});
const sourceList = {
  type: "object", name: "sources", label: "Sources", list: true,
  ui: { itemProps: (i: any) => ({ label: i?.field ? `${i.field}: ${i.url || ""}` : "Source" }) },
  fields: [
    { type: "string", name: "field", label: "Which fact" },
    { type: "string", name: "url", label: "Page it came from" },
  ],
};

const modelRef = { type: "reference", name: "model", label: "Model", collections: ["model"] };
const blockTemplates: any[] = [
  {
    name: "hero", label: "Big heading",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      { type: "string", name: "text", label: "Text", ui: { component: "textarea" } },
      { type: "image", name: "image", label: "Photo" },
      { type: "string", name: "image_credit", label: "Photo credit" },
    ],
  },
  {
    name: "brandHeader", label: "Brand header",
    fields: [{ type: "reference", name: "brand", label: "Brand", collections: ["brand"] }],
  },
  {
    name: "text", label: "Text",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      { type: "rich-text", name: "body", label: "Text" },
    ],
  },
  {
    name: "gallery", label: "Photo gallery",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      { ...modelRef, label: "Use this model's photos (optional)" },
      photoList("photos", "Or add photos here"),
    ],
  },
  {
    name: "floorplan", label: "Floorplan",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      modelRef,
    ],
  },
  {
    name: "specTable", label: "Spec table",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      { type: "object", name: "rows", label: "Models", list: true, fields: [modelRef] },
    ],
  },
  {
    name: "comparison", label: "Side-by-side comparison",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      { type: "object", name: "rows", label: "Models (two to four)", list: true, fields: [modelRef] },
    ],
  },
  {
    name: "modelGrid", label: "Model cards",
    fields: [
      { type: "string", name: "heading", label: "Heading" },
      { type: "reference", name: "brand", label: "All models from this brand", collections: ["brand"] },
      { type: "object", name: "rows", label: "Or pick models", list: true, fields: [modelRef] },
    ],
  },
];

export default defineConfig({
  branch,
  clientId: process.env.TINA_PUBLIC_CLIENT_ID || null,
  token: process.env.TINA_TOKEN || null,
  build: { outputFolder: "admin", publicFolder: "public", basePath: (process.env.NEXT_PUBLIC_BASE_PATH || "/catamaratlas").replace(/^\//, "") },
  media: { tina: { mediaRoot: "uploads", publicFolder: "public" } },
  schema: {
    collections: [
      {
        name: "model", label: "Models", path: "content/models", format: "json",
        ui: { router: ({ document }) => `/m/${document._sys.filename}/` },
        fields: [
          { type: "string", name: "photo_drop", label: "Add photos", ui: { component: PhotoDrop } },
          { type: "string", name: "name", label: "Model name", isTitle: true, required: true },
          { type: "reference", name: "brand", label: "Brand", collections: ["brand"] },
          { type: "string", name: "builder_key", label: "Brand name as shown on the model" },
          { type: "string", name: "type", label: "Type", options: TYPES },
          photoList(),
          { type: "string", name: "history", label: "History", ui: { component: "textarea" } },
          { type: "string", name: "builder", label: "Builder" },
          { type: "string", name: "builder_country", label: "Country built" },
          { type: "string", name: "designer", label: "Designer" },
          { type: "number", name: "first_year", label: "First built (year)" },
          { type: "number", name: "last_year", label: "Last built (year)" },
          { type: "string", name: "hulls_built", label: "Hulls built" },
          { type: "number", name: "loa_m", label: "Length overall (m)" },
          { type: "number", name: "beam_m", label: "Beam (m)" },
          { type: "number", name: "draft_m", label: "Draft (m)" },
          { type: "number", name: "displacement_kg", label: "Displacement (kg)" },
          { type: "number", name: "sail_area_m2", label: "Sail area (m²)" },
          { type: "string", name: "cabins", label: "Cabins" },
          {
            type: "object", name: "layout", label: "Floorplan and layout",
            fields: [
              { type: "image", name: "plan_image", label: "Floorplan image", },
              { type: "string", name: "plan_credit", label: "Floorplan credit" },
              { type: "string", name: "plan_permission", label: "Floorplan notes", ui: { component: "textarea" } },
              { type: "string", name: "layout_url", label: "Link to the official floorplan" },
              { type: "string", name: "layout_url_label", label: "Name of that page" },
              { type: "string", name: "cabins", label: "Cabins" },
              { type: "string", name: "heads", label: "Heads" },
              { type: "string", name: "berths", label: "Berths" },
              { type: "string", name: "galley", label: "Galley" },
              { type: "string", name: "helm", label: "Helm" },
              { type: "string", name: "versions", label: "Layout versions", list: true },
              { type: "string", name: "notes", label: "Notes", ui: { component: "textarea" } },
              { type: "string", name: "layout_note", label: "Layout note", ui: { component: "textarea" } },
              sourceList,
            ],
          },
          {
            type: "object", name: "reviews", label: "Published reviews", list: true,
            ui: { itemProps: (i: any) => ({ label: i?.publication ? `${i.publication}: ${i.title || ""}` : "Review" }) },
            fields: [
              { type: "string", name: "publication", label: "Publication" },
              { type: "string", name: "title", label: "Title" },
              { type: "string", name: "date", label: "Date (YYYY-MM-DD)" },
              { type: "string", name: "url", label: "Link" },
              { type: "string", name: "summary", label: "Summary in our words", ui: { component: "textarea" } },
            ],
          },
          sourceList,
          { type: "string", name: "notes", label: "Where sources differ", ui: { component: "textarea" } },
          { type: "string", name: "commons_category", label: "Wikimedia Commons category" },
        ],
      },
      {
        name: "brand", label: "Brands", path: "content/brands", format: "json",
        ui: { router: ({ document }) => `/b/${document._sys.filename}/` },
        fields: [
          { type: "string", name: "name", label: "Brand name", isTitle: true, required: true },
          photoList("photos", "Brand photos", "To show one of these on a model as well, open that model and click the photo under Add photos."),
          { type: "string", name: "summary", label: "About the brand", ui: { component: "textarea" } },
          { type: "string", name: "full_name", label: "Full company name" },
          { type: "string", name: "country", label: "Country" },
          { type: "number", name: "founded", label: "Founded (year)" },
          { type: "string", name: "status", label: "Status", options: [{ value: "active", label: "Still building" }, { value: "closed", label: "No longer building" }] },
          { type: "string", name: "website", label: "Website" },
          { type: "string", name: "makes", label: "What they build" },
          { type: "string", name: "sources", label: "Sources", list: true },
          { type: "boolean", name: "listed", label: "On the original brand list" },
          { type: "boolean", name: "found", label: "Builder confirmed" },
        ],
      },
      {
        name: "page", label: "Pages", path: "content/pages", format: "json",
        ui: { router: ({ document }) => `/p/${document._sys.filename}/` },
        fields: [
          { type: "string", name: "title", label: "Page title", isTitle: true, required: true },
          { type: "boolean", name: "in_menu", label: "Show in the top menu" },
          { type: "object", name: "blocks", label: "Sections", list: true, templates: blockTemplates },
        ],
      },
      {
        name: "settings", label: "Site design", path: "content/settings", format: "json",
        ui: {
          router: () => "/",
          allowedActions: { create: false, delete: false },
        },
        fields: [
          { type: "string", name: "site_name", label: "Site name", required: true, isTitle: true },
          { type: "string", name: "hero_heading", label: "Home page heading" },
          { type: "string", name: "hero_text", label: "Home page text", ui: { component: "textarea" } },
          { type: "string", name: "footer", label: "Footer text", ui: { component: "textarea" } },
          {
            type: "object", name: "colours", label: "Colours",
            fields: [
              { type: "string", name: "sea", label: "Main colour (header and bands)", ui: { component: "color" } },
              { type: "string", name: "sea2", label: "Second colour (links and panels)", ui: { component: "color" } },
              { type: "string", name: "accent", label: "Accent (buttons)", ui: { component: "color" } },
              { type: "string", name: "ink", label: "Text", ui: { component: "color" } },
              { type: "string", name: "background", label: "Page background", ui: { component: "color" } },
            ],
          },
          {
            type: "object", name: "type", label: "Fonts",
            fields: [
              { type: "string", name: "heading_font", label: "Heading font", options: ["Archivo", "Inter", "Fraunces", "DM Serif Display", "Space Grotesk", "Playfair Display"] },
              { type: "string", name: "body_font", label: "Body font", options: ["Inter", "Source Sans 3", "IBM Plex Sans", "Lora", "Nunito Sans"] },
              { type: "number", name: "base_size", label: "Body text size (px)" },
            ],
          },
          {
            type: "object", name: "layout", label: "Spacing and cards",
            fields: [
              { type: "string", name: "spacing", label: "Spacing", options: [{ value: "compact", label: "Compact" }, { value: "normal", label: "Normal" }, { value: "roomy", label: "Roomy" }] },
              { type: "number", name: "radius", label: "Corner rounding (px)" },
              { type: "string", name: "card_shape", label: "Card shape", options: [{ value: "4/5", label: "Tall (4:5)" }, { value: "3/4", label: "Taller (3:4)" }, { value: "1/1", label: "Square" }, { value: "4/3", label: "Wide (4:3)" }] },
              { type: "number", name: "columns_min", label: "Smallest card width (px)" },
            ],
          },
        ],
      },
    ],
  },
});
