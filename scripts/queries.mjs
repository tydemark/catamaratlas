// Copies the editor's GraphQL queries into lib/queries.json, so pages can use them without the full client.
import fs from "node:fs";
const T = await import("../tina/__generated__/types.js");
const q = { model: T.ModelDocument, brand: T.BrandDocument, page: T.PageDocument, settings: T.SettingsDocument };
for (const [k, v] of Object.entries(q)) if (!v) throw new Error("missing query " + k);
fs.writeFileSync(new URL("../lib/queries.json", import.meta.url), JSON.stringify(q, null, 1));
console.log("queries.json written");
