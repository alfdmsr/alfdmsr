import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import subsetFont from "subset-font";

const FONTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../assets/fonts");

const FONT_DEFS = [
  { key: "display-600", family: "Bricolage Grotesque", weight: 600, woff: "bricolage-600.woff", woff2: "bricolage-600.woff2" },
  { key: "display-800", family: "Bricolage Grotesque", weight: 800, woff: "bricolage-800.woff", woff2: "bricolage-800.woff2" },
  { key: "sans-400", family: "Inter", weight: 400, woff: "inter-400.woff", woff2: "inter-400.woff2" },
  { key: "sans-600", family: "Inter", weight: 600, woff: "inter-600.woff", woff2: "inter-600.woff2" },
  { key: "mono-500", family: "JetBrains Mono", weight: 500, woff: "jetbrains-mono-500.woff", woff2: "jetbrains-mono-500.woff2" },
];

export const FF = {
  display: "'Bricolage Grotesque', system-ui, -apple-system, sans-serif",
  sans: "'Inter', system-ui, -apple-system, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
};

const loaded = new Map();
const subsetCache = new Map();

export async function loadFonts() {
  if (loaded.size === FONT_DEFS.length) return;
  for (const def of FONT_DEFS) {
    const woffBuf = await readFile(path.join(FONTS_DIR, def.woff));
    const woff2Buf = await readFile(path.join(FONTS_DIR, def.woff2));
    const parsed = opentype.parse(woffBuf.buffer.slice(woffBuf.byteOffset, woffBuf.byteOffset + woffBuf.byteLength));
    loaded.set(def.key, { ...def, parsed, woff2Buf });
  }
}

function resolveKey(family = "sans", weight = 400) {
  if (family === "display" || family.includes("Bricolage")) {
    return weight >= 700 ? "display-800" : "display-600";
  }
  if (family === "mono" || family.includes("JetBrains")) {
    return "mono-500";
  }
  return weight >= 600 ? "sans-600" : "sans-400";
}

export function measureText(text, size, family = "sans", weight = 400) {
  const entry = loaded.get(resolveKey(family, weight));
  if (!entry) return String(text).length * size * 0.56;
  return entry.parsed.getAdvanceWidth(String(text), size);
}

export function truncate(text, maxWidth, size, family = "sans", weight = 400) {
  const s = String(text ?? "");
  if (measureText(s, size, family, weight) <= maxWidth) return s;
  const ell = "...";
  const ellW = measureText(ell, size, family, weight);
  let lo = 0;
  let hi = s.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (measureText(s.slice(0, mid), size, family, weight) + ellW <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return s.slice(0, Math.max(0, lo)).trimEnd() + ell;
}

export function wrapText(text, maxWidth, size, maxLines = 2, family = "sans", weight = 400) {
  const words = String(text ?? "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = line ? `${line} ${word}` : word;
    if (measureText(candidate, size, family, weight) <= maxWidth) {
      line = candidate;
    } else {
      if (lines.length === maxLines - 1) {
        const rest = [line, ...words.slice(i)].filter(Boolean).join(" ");
        lines.push(truncate(rest, maxWidth, size, family, weight));
        return lines;
      }
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(truncate(line, maxWidth, size, family, weight));
  return lines.slice(0, maxLines);
}

export async function embedUsedFonts(svgBody) {
  // Collect all visible text characters inside <text> / <tspan>
  const stripped = svgBody
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<title[\s\S]*?<\/title>/g, "");
  const chars = new Set([" ", ".", ",", "-", "+", "%", "/", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
  for (const m of stripped.matchAll(/>([^<]+)</g)) {
    const decoded = m[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    for (const ch of decoded) chars.add(ch);
  }
  const charset = [...chars].sort().join("");

  const rules = [];
  for (const def of FONT_DEFS) {
    const entry = loaded.get(def.key);
    if (!entry) continue;
    const usedFamily =
      (def.key.startsWith("display") && svgBody.includes("Bricolage")) ||
      (def.key.startsWith("sans") && svgBody.includes("Inter")) ||
      (def.key.startsWith("mono") && svgBody.includes("JetBrains"));
    if (!usedFamily) continue;

    // Also check weight presence to avoid embedding unused weights
    if (def.key === "display-600" && !/font-weight="600"/.test(svgBody)) continue;
    if (def.key === "display-800" && !/font-weight="(700|800)"/.test(svgBody)) continue;
    if (def.key === "sans-600" && !/font-weight="(600|700)"/.test(svgBody)) continue;

    const cacheKey = `${def.key}:${charset}`;
    let b64 = subsetCache.get(cacheKey);
    if (!b64) {
      const sub = await subsetFont(entry.woff2Buf, charset, { targetFormat: "woff2" });
      b64 = Buffer.from(sub).toString("base64");
      subsetCache.set(cacheKey, b64);
    }
    rules.push(
      `@font-face{font-family:'${def.family}';font-style:normal;font-weight:${def.weight};src:url(data:font/woff2;base64,${b64}) format('woff2');}`
    );
  }
  return rules.join("");
}
