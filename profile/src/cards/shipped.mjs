import { GROUP, GUTTER, LANG_COLORS, R, ROW } from "../render/theme.mjs";
import { FF, measureText, truncate, wrapText } from "../render/fonts.mjs";
import { esc } from "../render/svg.mjs";
import { sectionHeaderTile } from "./kit.mjs";

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 42);

export function tiles({ stats }) {
  const repos = stats.recentRepos || [];
  if (!repos.length) return [];

  const header = sectionHeaderTile("h-shipped", "Recently Shipped", `${repos.length} PUBLIC REPOS`, GROUP.shipped);
  const w = ROW / 2;
  const h = 136;

  const cards = repos.map((r, idx) => ({
    key: `repo-${slug(r.name)}`,
    group: "shipped",
    slot: "50%",
    w,
    href: r.url,
    alt: `${r.name}: ${r.description || "GitHub repository"}`,
    draw(theme) {
      const innerW = w - GUTTER * 2;
      const innerH = h - GUTTER * 2;
      const accent = GROUP.shipped[theme.name];

      const nameText = truncate(r.name, innerW - 90, 15, "display", 800);
      const dateStr = r.pushedAt || "";
      const dateW = measureText(dateStr, 10.5, "mono", 500);
      const desc = r.description || "Public repository on GitHub — open to inspect code and commits.";
      const descLines = wrapText(desc, innerW - 48, 12, 2, "sans", 400);

      const langColor = LANG_COLORS[r.language] || LANG_COLORS.default;
      const langLabel = r.language || "Code";
      const rightMeta = r.stars > 0 ? `* ${r.stars}  ->` : "OPEN ->";
      const rightW = measureText(rightMeta, 10.5, "mono", 500);

      const body = [
        `<g class="fi" style="--d:${(0.04 + idx * 0.05).toFixed(2)}s">`,
        `<text x="24" y="34" font-family="${FF.display}" font-size="15" font-weight="800" fill="${theme.text}">${esc(nameText)}</text>`,
        dateStr
          ? `<text x="${innerW - 24 - dateW}" y="33" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.faint}">${esc(dateStr)}</text>`
          : "",
        ...descLines.map(
          (ln, i) =>
            `<text x="24" y="${56 + i * 17}" font-family="${FF.sans}" font-size="12" font-weight="400" fill="${theme.muted}">${esc(ln)}</text>`
        ),
        `<circle cx="28" cy="${innerH - 22}" r="4" fill="${langColor}"/>`,
        `<text x="38" y="${innerH - 18}" font-family="${FF.mono}" font-size="11" font-weight="500" fill="${theme.muted}">${esc(langLabel)}</text>`,
        `<text x="${innerW - 24 - rightW}" y="${innerH - 18}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${accent}">${esc(rightMeta)}</text>`,
        `</g>`,
      ].join("");

      return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card, title: r.name };
    },
  }));

  return [header, ...cards];
}
