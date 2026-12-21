import fs from "node:fs";
import path from "node:path";

export function readJSON(rel) {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), rel), "utf8"));
}
export function siteProps() {
  return {
    settings: readJSON("content/settings/site.json"),
    menuPages: readJSON("lib/pages.json").filter((p) => p.in_menu),
  };
}
export function legacyMain() {
  return fs.readFileSync(path.join(process.cwd(), "legacy/main.html"), "utf8");
}
