import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchWithRetry } from "./github/client.mjs";
import { sq } from "./render/svg.mjs";

const ICONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../assets/icons");
const SKILL_DIR = path.join(ICONS_DIR, "skillicons");
const CUSTOM_DIR = path.join(ICONS_DIR, "custom");

const CUSTOM_META = {
  numpy: { file: "numpy.svg", color: "#4DABCF", darkColor: "#5AC8FA", label: "NumPy" },
  pandas: { file: "pandas.svg", color: "#150458", darkColor: "#A5B4FC", label: "Pandas" },
  mlflow: { file: "mlflow.svg", color: "#0194E2", darkColor: "#38BDF8", label: "MLflow" },
};

// Sanitize third-party SVG icon: strip scripts, images, event handlers, external URLs,
// and namespace all internal IDs so icons never collide inside a combined card SVG.
export function sanitizeIcon(rawSvg, prefix) {
  let s = String(rawSvg)
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<image[^>]*>([\s\S]*?<\/image>)?/gi, "")
    .replace(/<title[\s\S]*?<\/title>/gi, "")
    .replace(/\sxmlns(?::\w+)?="[^"]*"/gi, "")
    .replace(/\sxmlns(?::\w+)?='[^']*'/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/https?:\/\/[^"')>\s]+/gi, "");

  // Extract viewBox and inner markup
  const vbMatch = s.match(/viewBox="([^"]+)"/i);
  const viewBox = vbMatch ? vbMatch[1] : "0 0 256 256";
  const innerMatch = s.match(/<svg[^>]*>([\s\S]*)<\/svg>/i);
  let inner = innerMatch ? innerMatch[1].trim() : "";

  // Namespace ids & url(#id) / href="#id"
  const ids = new Set();
  for (const m of inner.matchAll(/\bid="([^"]+)"/g)) ids.add(m[1]);
  for (const id of ids) {
    const safe = `${prefix}_${id}`;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    inner = inner
      .replace(new RegExp(`\\bid="${escaped}"`, "g"), `id="${safe}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, "g"), `url(#${safe})`)
      .replace(new RegExp(`href="#${escaped}"`, "g"), `href="#${safe}"`);
  }

  return { viewBox, inner };
}

async function buildCustomTile(name, theme) {
  const meta = CUSTOM_META[name];
  const raw = await readFile(path.join(CUSTOM_DIR, meta.file), "utf8");
  const { viewBox, inner } = sanitizeIcon(raw, `c_${name}_${theme}`);
  const bg = theme === "dark" ? "#242938" : "#F4F2ED";
  const stroke = theme === "dark" ? "#343B4F" : "#E3E0D8";
  const fill = theme === "dark" ? meta.darkColor : meta.color;
  const tiled = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">`,
    sq(2, 2, 252, 252, 58, `fill="${bg}" stroke="${stroke}" stroke-width="4"`),
    `<svg x="48" y="48" width="160" height="160" viewBox="${viewBox}" fill="${fill}">${inner}</svg>`,
    `</svg>`,
  ].join("");
  return sanitizeIcon(tiled, `custom_${name}_${theme}`);
}

async function loadOne(name, theme, { offline = false } = {}) {
  if (CUSTOM_META[name]) {
    return buildCustomTile(name, theme);
  }
  const cachePath = path.join(SKILL_DIR, `${name}-${theme}.svg`);
  try {
    const cached = await readFile(cachePath, "utf8");
    return sanitizeIcon(cached, `si_${name}_${theme}`);
  } catch {
    if (offline) return null;
  }

  try {
    const url = `https://skillicons.dev/icons?i=${encodeURIComponent(name)}&theme=${theme}`;
    const res = await fetchWithRetry(url, { headers: { "User-Agent": "alfdmsr-profile-generator" } });
    const text = await res.text();
    if (!text.includes("<svg")) return null;
    await mkdir(SKILL_DIR, { recursive: true });
    await writeFile(cachePath, text);
    return sanitizeIcon(text, `si_${name}_${theme}`);
  } catch (err) {
    console.error(`icon fetch failed for ${name} (${theme}): ${err.message}`);
    return null;
  }
}

export async function loadStackIcons(profile, opts = {}) {
  const names = new Set();
  for (const list of Object.values(profile.skillicons || {})) {
    for (const raw of String(list).split(",")) {
      const n = raw.trim().toLowerCase();
      if (n) names.add(n);
    }
  }

  const icons = { light: {}, dark: {} };
  for (const name of names) {
    for (const theme of ["light", "dark"]) {
      const parsed = await loadOne(name, theme, opts);
      if (parsed) icons[theme][name] = parsed;
    }
  }
  return icons;
}

export async function loadSocialGlyphs() {
  return JSON.parse(await readFile(path.join(ICONS_DIR, "socials.json"), "utf8"));
}
