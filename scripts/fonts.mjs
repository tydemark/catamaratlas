// Downloads the site's font choices from Google Fonts into public/fonts so visitors' browsers
// never contact Google. Run once after adding a font to FONT_AXES in lib/fonts.js:
//   node scripts/fonts.mjs
import fs from "node:fs";
import path from "node:path";
import { FONT_AXES } from "../lib/fonts.js";

const out = path.join(process.cwd(), "public/fonts");
fs.mkdirSync(out, { recursive: true });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const KEEP = new Set(["latin", "latin-ext"]);
import { fontSlug as slug } from "../lib/fonts.js";

for (const [name, axes] of Object.entries(FONT_AXES)) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${axes}&display=swap`, { headers: { "User-Agent": UA } })).text();
  const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*{[^}]*})/g)].filter((m) => KEEP.has(m[1]));
  let local = "";
  const seen = new Map();
  for (const [, subset, block] of blocks) {
    const url = block.match(/url\((https:[^)]+)\)/)[1];
    if (!seen.has(url)) {
      const file = `${slug(name)}-${subset}-${seen.size}.woff2`;
      seen.set(url, file);
      fs.writeFileSync(path.join(out, file), Buffer.from(await (await fetch(url)).arrayBuffer()));
    }
    const file = seen.get(url);
    local += `/* ${subset} */\n` + block.replace(url, file) + "\n";
  }
  fs.writeFileSync(path.join(out, `${slug(name)}.css`), local);
  console.log(name, blocks.length, "faces");
}
