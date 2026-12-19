// Tech-stack icons from skillicons.dev, fetched once, sanitized and cached in assets/icons/ (committed),
// so builds work offline and cards never reference external URLs.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchWithRetry } from "./github/client.mjs";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "icons", "skillicons");

// Strip anything that could load or run something; keep only the inner drawing of the 256x256 icon.
// Ids are namespaced per icon so many icons can share one SVG document.
export function sanitizeIcon(svg, ns) {
  let s = String(svg)
    .replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/gi, "")
    .replace(/<(script|foreignObject|image|style|use|a)\b[\s\S]*?(<\/\1>|\/>)/gi, "")
    .replace(/\s(on\w+|xlink:href|href|style|class)\s*=\s*("[^"]*"|'[^']*')/gi, "");
  // skillicons wraps the real icon in an outer <svg><g>; keep only the innermost <svg> body
  const open = s.lastIndexOf("<svg");
  if (open >= 0) {
    const start = s.indexOf(">", open) + 1;
    s = s.slice(start, s.indexOf("</svg>", start));
  }
  s = s.replace(/\bid="([^"]+)"/g, `id="${ns}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${ns}-$1)`);
  // any leftover absolute URL means we can't trust this icon
  if (/https?:\/\/|data:/i.test(s.replace(/xmlns(:\w+)?="[^"]*"/g, ""))) throw new Error(`icon ${ns} still has an external reference`);
  return s.trim();
}

export async function loadStackIcons(profile, { offline = false } = {}) {
  await mkdir(DIR, { recursive: true });
  const ids = [...new Set(Object.values(profile.skillicons || {}).flatMap((v) => v.split(",").map((s) => s.trim()).filter(Boolean)))];
  const out = {};
  for (const id of ids) {
    for (const theme of ["light", "dark"]) {
      const file = path.join(DIR, `${id}-${theme}.svg`);
      let raw = await readFile(file, "utf8").catch(() => null);
      if (!raw && !offline) {
        try {
          const res = await fetchWithRetry(`https://skillicons.dev/icons?i=${encodeURIComponent(id)}&theme=${theme}`, { headers: { "User-Agent": "profile-cards" } }, { retries: 3 });
          if (res.ok) { raw = await res.text(); await writeFile(file, raw); }
        } catch (err) { console.error(`skillicon ${id} (${theme}) failed: ${err.message}`); }
      }
      if (raw) (out[id] ||= {})[theme] = sanitizeIcon(raw, `i-${id}-${theme[0]}`);
    }
  }
  return out;
}
