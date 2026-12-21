export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/catamaratlas";
export const refSlug = (v) =>
  !v ? "" : typeof v === "string" ? v.replace(/^.*\//, "").replace(/\.json$/, "") : (v._sys && v._sys.filename) || "";

const WM = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/)(?:thumb\/)?([0-9a-f]\/[0-9a-f]{2}\/)([^/?#]+)(?:\/\d+px-[^/?#]+)?$/;
export function imgSrc(u, w, ow) {
  u = String(u || "");
  if (/^\/(?!\/)/.test(u) && !u.startsWith(BASE + "/")) u = BASE + u;
  const m = u.match(WM);
  if (!m || !w) return u;
  return ow && ow <= w ? `${m[1]}${m[2]}${m[3]}` : `${m[1]}thumb/${m[2]}${m[3]}/${w}px-${m[3]}`;
}
export const FOCUS = { top: "50% 12%", center: "50% 50%", hull: "50% 72%", bottom: "50% 92%" };
