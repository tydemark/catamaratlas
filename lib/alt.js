// Alt text and type words built from a model's details. Shared by the pages, the sitemap and search data.
const KIND = {
  power: "power catamaran",
  trimaran: "trimaran",
  "voyaging canoe": "voyaging canoe",
  beach: "beach catamaran",
  racing: "racing catamaran",
  historic: "historic catamaran",
};
export const kindOf = (type) => KIND[type] || "sailing catamaran";
export const metres = (v) => (v == null || v === "" ? "" : `${+(+v).toFixed(1)} m`);

export function autoAlt(m, brandName) {
  const by = brandName || m.builder_key || m.builder || "";
  const bits = [`${m.name} ${kindOf(m.type)}${by && by !== m.name ? ` by ${by}` : ""}`];
  if (m.loa_m) bits.push(metres(m.loa_m));
  if (m.first_year) bits.push(`launched ${m.first_year}`);
  return bits.join(", ");
}
export const HOME_TITLE = "Catamaran models by builder, with specs and history";
