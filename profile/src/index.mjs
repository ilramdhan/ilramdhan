#!/usr/bin/env node
// CLI: fetch -> derive -> render SVG tiles (light/dark) -> generate README.md.
// Flags: --offline (render from data/stats.json snapshot), --only=<tile key prefix>
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFonts } from "./render/fonts.mjs";
import { svgCard } from "./render/svg.mjs";
import { THEMES } from "./render/theme.mjs";
import { allTiles } from "./cards/index.mjs";
import { derive } from "./stats/derive.mjs";
import { validateProfile } from "./stats/validate.mjs";
import { renderReadme } from "./readme.mjs";
import { loadStackIcons } from "./icons.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(ROOT, "dist", "cards");
const SNAPSHOT = path.join(DATA, "stats.json");
export const SIZE_BUDGET = 150 * 1024; // per SVG

const OFFLINE = process.argv.includes("--offline");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7) || null;

async function readSnapshot() {
  try { return JSON.parse(await readFile(SNAPSHOT, "utf8")); } catch { return null; }
}

const profile = validateProfile(JSON.parse(await readFile(path.join(DATA, "profile.json"), "utf8")));

let snapshot = null;
if (OFFLINE) {
  snapshot = await readSnapshot();
  if (!snapshot) { console.error("--offline given but no data/stats.json snapshot exists."); process.exit(1); }
} else {
  try {
    const { collect } = await import("./github/collect.mjs");
    snapshot = await collect(profile);
    const prev = await readSnapshot();
    if (snapshot.posts === null) snapshot.posts = prev?.posts ?? []; // blog failed: keep cached posts
    for (const k of ["yearly", "oss", "wakatime"]) if (snapshot[k] == null) snapshot[k] = prev?.[k] ?? null; // non-fatal parts
    await writeFile(SNAPSHOT, JSON.stringify(snapshot, null, 2) + "\n");
  } catch (err) {
    console.error(`Fetch failed: ${err.message}`);
    snapshot = await readSnapshot();
    if (!snapshot) { console.error("No snapshot to fall back to. Failing."); process.exit(1); }
    console.error("WARNING: rendering from last-good snapshot (data/stats.json).");
  }
}

const stats = derive(snapshot);
const ctx = { profile, stats, icons: await loadStackIcons(profile, { offline: OFFLINE }) };

await loadFonts();
await mkdir(OUT, { recursive: true });

const tiles = allTiles(ctx);
const written = new Set();
for (const tile of tiles) {
  if (ONLY && !tile.key.startsWith(ONLY)) continue;
  const svgs = {};
  for (const t of Object.values(THEMES)) {
    const d = tile.draw(t);
    svgs[t.name] = await svgCard(d.w ?? tile.w, d.h, d.body, d.title, { bg: d.bg, stroke: d.stroke, decor: d.decor, r: d.r });
  }
  // A theme-independent (loud) tile is written once and used without <picture>.
  tile.themed = svgs.light !== svgs.dark;
  const files = tile.themed ? { [`${tile.key}-light.svg`]: svgs.light, [`${tile.key}-dark.svg`]: svgs.dark } : { [`${tile.key}.svg`]: svgs.light };
  for (const [file, svg] of Object.entries(files)) {
    const bytes = Buffer.byteLength(svg);
    if (bytes > SIZE_BUDGET) throw new Error(`${file} is ${bytes} bytes, over the ${SIZE_BUDGET} byte budget`);
    await writeFile(path.join(OUT, file), svg);
    written.add(file);
    console.log(`wrote dist/cards/${file} (${(bytes / 1024).toFixed(1)} KB)`);
  }
}

if (!ONLY) {
  // drop tiles that no longer exist (e.g. a repo that fell off "recently shipped")
  for (const f of await readdir(OUT)) if (!written.has(f)) await rm(path.join(OUT, f));
  const readme = renderReadme(ctx, tiles);
  await writeFile(path.join(ROOT, "..", "README.md"), readme);
  console.log(`wrote README.md (${tiles.length} tiles)`);
}
console.log(`Done: ${written.size} SVG files.`);
