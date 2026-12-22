// Font choices offered in the editor. Files live in public/fonts (see scripts/fonts.mjs).
export const FONT_AXES = {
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
export const fontSlug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
