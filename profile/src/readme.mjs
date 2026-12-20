import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { esc } from "./render/svg.mjs";

const TEMPLATE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "../templates/README.md");

function tileHtml(tile) {
  const alt = esc(tile.alt || tile.key);
  const img = tile.themed
    ? `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/dist/cards/${tile.key}-dark.svg"><img src="profile/dist/cards/${tile.key}-light.svg" width="${tile.slot}" alt="${alt}"></picture>`
    : `<img src="profile/dist/cards/${tile.key}.svg" width="${tile.slot}" alt="${alt}">`;
  return tile.href ? `<a href="${esc(tile.href)}">${img}</a>` : img;
}

export function renderReadme(ctx, tiles, templateOverride = null) {
  const tpl = templateOverride ?? readFileSync(TEMPLATE_PATH, "utf8");
  const placed = new Set();

  let out = tpl.replace(/\{\{handle\}\}/g, ctx.profile.handle);

  out = out.replace(/<!--\s*tiles:\s*([a-z0-9_-]+)\s*-->/gi, (_, name) => {
    const matched = tiles.filter((t) => t.group === name || t.key === name);
    for (const m of matched) placed.add(m.key);
    return matched.map(tileHtml).join("");
  });

  const unplaced = tiles.filter((t) => !placed.has(t.key)).map((t) => t.key);
  if (unplaced.length) {
    throw new Error(`Unplaced tiles in templates/README.md: ${unplaced.join(", ")}`);
  }

  return out;
}
