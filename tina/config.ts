import { defineConfig } from "tinacms";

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
const photoList = (name = "photos", label = "Photos") => ({
  type: "object", name, label, list: true,
  description: "The first photo is the main one. Drag to reorder.",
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
          photoList("photos", "Brand photos"),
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
