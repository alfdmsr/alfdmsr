#!/usr/bin/env node
// CLI: fetch GitHub stats -> derive -> render SVG tiles -> compile ../README.md
// Flags: --offline (use cached data/stats.json), --only=<key prefix>
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFonts } from "./render/fonts.mjs";
import { resetAnim, svgCard } from "./render/svg.mjs";
import { THEMES } from "./render/theme.mjs";
import { allTiles } from "./cards/index.mjs";
import { derive } from "./stats/derive.mjs";
import { validateProfile } from "./stats/validate.mjs";
import { renderReadme } from "./readme.mjs";
import { loadSocialGlyphs, loadStackIcons } from "./icons.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(ROOT, "dist", "cards");
const SNAPSHOT = path.join(DATA, "stats.json");
export const SIZE_BUDGET = 150 * 1024;

const OFFLINE = process.argv.includes("--offline");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7) || null;

async function readSnapshot() {
  try {
    return JSON.parse(await readFile(SNAPSHOT, "utf8"));
  } catch {
    return null;
  }
}

const profile = validateProfile(JSON.parse(await readFile(path.join(DATA, "profile.json"), "utf8")));

let snapshot = null;
if (OFFLINE) {
  snapshot = await readSnapshot();
  if (!snapshot) {
    console.error("--offline given but no data/stats.json snapshot exists.");
    process.exit(1);
  }
} else {
  try {
    const { collect } = await import("./github/collect.mjs");
    snapshot = await collect(profile);
    await writeFile(SNAPSHOT, JSON.stringify(snapshot, null, 2) + "\n");
  } catch (err) {
    console.error(`Fetch failed: ${err.message}`);
    snapshot = await readSnapshot();
    if (!snapshot) {
      console.error("No snapshot to fall back to. Failing.");
      process.exit(1);
    }
    console.error("WARNING: rendering from last-good snapshot (data/stats.json).");
  }
}

const stats = derive(snapshot);
const [icons, socialGlyphs] = await Promise.all([
  loadStackIcons(profile, { offline: OFFLINE }),
  loadSocialGlyphs(),
]);
const ctx = { profile, stats, icons, socialGlyphs };

await loadFonts();
await mkdir(OUT, { recursive: true });

const tiles = allTiles(ctx);
const written = new Set();

for (const tile of tiles) {
  if (ONLY && !tile.key.startsWith(ONLY)) continue;
  const svgs = {};
  for (const t of Object.values(THEMES)) {
    resetAnim();
    const d = tile.draw(t);
    svgs[t.name] = await svgCard(d.w ?? tile.w, d.h, d.body, d.title, {
      bg: d.bg,
      stroke: d.stroke,
      decor: d.decor,
      r: d.r,
    });
  }
  tile.themed = svgs.light !== svgs.dark;
  const files = tile.themed
    ? { [`${tile.key}-light.svg`]: svgs.light, [`${tile.key}-dark.svg`]: svgs.dark }
    : { [`${tile.key}.svg`]: svgs.light };

  for (const [file, svg] of Object.entries(files)) {
    const bytes = Buffer.byteLength(svg);
    if (bytes > SIZE_BUDGET) {
      throw new Error(`${file} is ${bytes} bytes, over the ${SIZE_BUDGET} byte budget`);
    }
    await writeFile(path.join(OUT, file), svg);
    written.add(file);
    console.log(`wrote dist/cards/${file} (${(bytes / 1024).toFixed(1)} KB)`);
  }
}

if (!ONLY) {
  for (const f of await readdir(OUT)) {
    if (!written.has(f)) await rm(path.join(OUT, f));
  }
  const readme = renderReadme(ctx, tiles);
  await writeFile(path.join(ROOT, "..", "README.md"), readme);
  console.log(`wrote README.md (${tiles.length} tiles)`);
}
console.log(`Done: ${written.size} SVG files.`);
