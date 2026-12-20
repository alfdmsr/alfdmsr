import { GROUP, GUTTER, LANG_COLORS, R, ROW } from "../render/theme.mjs";
import { FF, measureText, truncate, wrapText } from "../render/fonts.mjs";
import { esc, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

export function tiles({ profile, stats }) {
  const w = ROW;
  const h = 132;
  const latest = stats.latestRepo;

  return [
    {
      key: "now",
      group: "now",
      slot: "100%",
      w,
      href: latest?.url || `https://github.com/${profile.handle}`,
      alt: `Currently: ${profile.now}`,
      draw(theme) {
        const innerW = w - GUTTER * 2;
        const innerH = h - GUTTER * 2;
        const accent = GROUP.now[theme.name];

        const leftW = latest ? 535 : innerW - 56;
        const lines = wrapText(profile.now, leftW, 14.5, 2, "sans", 400);
        const textLines = lines
          .map(
            (ln, i) =>
              `<text x="28" y="${64 + i * 22}" font-family="${FF.sans}" font-size="14.5" font-weight="400" fill="${theme.text}">${esc(ln)}</text>`
          )
          .join("");

        let latestBlock = "";
        if (latest) {
          const boxW = 290;
          const boxX = innerW - 24 - boxW;
          const boxY = 18;
          const boxH = innerH - 36;
          const repoName = truncate(latest.name, boxW - 32, 14, "display", 800);
          const langColor = LANG_COLORS[latest.language] || LANG_COLORS.default;
          const metaParts = [latest.language, latest.pushedAt].filter(Boolean).join(" · ");
          latestBlock = [
            sq(boxX, boxY, boxW, boxH, R.tile, `fill="${theme.tile}" stroke="${theme.stroke}" stroke-width="1"`),
            eyebrow(boxX + 16, boxY + 23, "LATEST PUSH", theme.faint),
            `<text x="${boxX + 16}" y="${boxY + 46}" font-family="${FF.display}" font-size="14" font-weight="800" fill="${theme.text}">${esc(repoName)}</text>`,
            `<circle cx="${boxX + 20}" cy="${boxY + 63}" r="3.5" fill="${langColor}"/>`,
            `<text x="${boxX + 30}" y="${boxY + 67}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.muted}">${esc(truncate(metaParts, boxW - 44, 10.5, "mono", 500))}</text>`,
          ].join("");
        }

        const nowLabelW = measureText("CURRENTLY BUILDING", 11, "mono", 500);

        const body = [
          `<circle cx="32" cy="31" r="4" fill="${accent}" class="pulse"/>`,
          eyebrow(44, 35, "CURRENTLY BUILDING", accent),
          `<line x1="${56 + nowLabelW}" y1="31" x2="${leftW + 16}" y2="31" stroke="${theme.stroke}" stroke-width="1"/>`,
          textLines,
          latestBlock,
        ].join("");

        return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card, title: `Currently: ${profile.now}` };
      },
    },
  ];
}
