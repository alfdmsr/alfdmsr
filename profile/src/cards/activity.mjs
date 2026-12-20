import { GUTTER, LOUD, R, ROW } from "../render/theme.mjs";
import { FF, measureText } from "../render/fonts.mjs";
import { esc, pill, rollNumber, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

export function tiles({ profile, stats }) {
  const w = ROW / 2;
  const h = 250;
  const a = stats.activity;

  return [
    {
      key: "activity",
      group: "stats",
      slot: "50%",
      w,
      href: `https://github.com/${profile.handle}`,
      alt: `${a.longestStreak}-day longest streak, ${a.activeDays} active days in the last year`,
      draw() {
        const innerW = w - GUTTER * 2;
        const innerH = h - GUTTER * 2;
        const c = LOUD.activity;

        const decor = [
          `<g transform="translate(${GUTTER},${GUTTER})">`,
          sq(312, -36, 145, 145, 36, `fill="${c.accent}" fill-opacity="0.10" class="pop" style="--d:.14s"`),
          `</g>`,
        ].join("");

        const num = rollNumber(26, 86, `${a.longestStreak}d`, { size: 44, fill: c.fg, delay: 0.1 });
        const badgeText = a.currentStreak > 0 ? `${a.currentStreak}D STREAK` : `${a.activeDays} ACTIVE DAYS`;
        const badgeW = Math.ceil(measureText(badgeText, 10.5, "mono", 500) + 24);
        const badge = pill(innerW - 26 - badgeW, 22, 24, badgeText, {
          bg: c.fg,
          fg: c.bg,
          fontSize: 10.5,
          padX: 12,
        });

        // 26-week mini contribution heatmap (last 182 days)
        const days = (stats.recent?.days || []).slice(-182);
        const weeks = [];
        for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
        const maxCount = Math.max(1, ...days.map((d) => d.contributionCount || 0));

        const cols = weeks.length || 26;
        const gap = 3;
        const gridW = innerW - 52;
        const cell = Math.min(10, Math.floor((gridW - gap * (cols - 1)) / cols));
        const actualGridW = cols * cell + (cols - 1) * gap;
        const startX = 26 + Math.floor((gridW - actualGridW) / 2);
        const startY = innerH - 18 - (7 * cell + 6 * gap);

        const levels = [
          "rgba(14,16,18,0.09)",
          "rgba(79,70,229,0.34)",
          "rgba(79,70,229,0.62)",
          "rgba(79,70,229,0.88)",
          "#0E1012",
        ];

        const cells = [];
        weeks.forEach((wk, col) => {
          wk.forEach((day, row) => {
            const cnt = day.contributionCount || 0;
            const lvl = cnt === 0 ? 0 : Math.min(4, Math.ceil((cnt / maxCount) * 4));
            const cx = startX + col * (cell + gap);
            const cy = startY + row * (cell + gap);
            const delay = ((col + row) * 0.015).toFixed(2);
            cells.push(
              `<rect x="${cx}" y="${cy}" width="${cell}" height="${cell}" rx="${R.cell}" fill="${levels[lvl]}" class="cell" style="--d:${delay}s"/>`
            );
          });
        });

        const subline = `Longest streak · ${a.activeDays} active days · peak ${a.biggestDay.count}/day`;

        const body = [
          eyebrow(26, 36, "CODING RHYTHM", c.sub),
          badge.svg,
          num.svg,
          `<text x="26" y="109" font-family="${FF.sans}" font-size="12.5" font-weight="600" fill="${c.sub}" class="fi" style="--d:.16s">${esc(subline)}</text>`,
          `<g>${cells.join("")}</g>`,
        ].join("");

        return { w, h, body, decor, bg: c.bg, r: R.card, title: `Coding rhythm: ${a.longestStreak}-day longest streak` };
      },
    },
  ];
}
