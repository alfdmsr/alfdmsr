import { GUTTER, LOUD, R, ROW } from "../render/theme.mjs";
import { FF } from "../render/fonts.mjs";
import { esc, fmtNum, rollNumber, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

export function tiles({ profile, stats }) {
  const w = ROW / 2;
  const h = 250;
  return [
    {
      key: "stats",
      group: "stats",
      slot: "50%",
      w,
      href: `https://github.com/${profile.handle}`,
      alt: `GitHub stats: ${fmtNum(stats.allTime.contributions)} contributions all time`,
      draw() {
        const innerW = w - GUTTER * 2;
        const innerH = h - GUTTER * 2;
        const c = LOUD.stats;

        const decor = [
          `<g transform="translate(${GUTTER},${GUTTER})">`,
          sq(286, -40, 175, 175, 42, `fill="#FFFFFF" fill-opacity="0.07" class="pop" style="--d:.1s"`),
          sq(334, 72, 118, 118, 30, `fill="${c.accent}" fill-opacity="0.12" class="pop" style="--d:.2s"`),
          `</g>`,
        ].join("");

        const num = rollNumber(26, 108, fmtNum(stats.allTime.contributions), { size: 50, fill: c.accent, delay: 0.08 });

        const metrics = [
          { label: "COMMITS", value: fmtNum(stats.allTime.commits) },
          { label: "REPOS", value: fmtNum(stats.repos.total) },
          { label: "LAST 365D", value: fmtNum(stats.recent.contributions) },
        ];

        const chipGap = 10;
        const chipW = Math.floor((innerW - 52 - chipGap * 2) / 3);
        const chipY = innerH - 78;
        const chips = metrics
          .map((m, i) => {
            const cx = 26 + i * (chipW + chipGap);
            return [
              `<g class="fi" style="--d:${(0.22 + i * 0.06).toFixed(2)}s">`,
              sq(cx, chipY, chipW, 56, R.tile, `fill="#000000" fill-opacity="0.22"`),
              `<text x="${cx + 14}" y="${chipY + 23}" font-family="${FF.mono}" font-size="9.5" font-weight="500" letter-spacing="0.8" fill="${c.sub}">${esc(m.label)}</text>`,
              `<text x="${cx + 14}" y="${chipY + 45}" font-family="${FF.display}" font-size="19" font-weight="800" fill="${c.fg}">${esc(m.value)}</text>`,
              `</g>`,
            ].join("");
          })
          .join("");

        const body = [
          eyebrow(26, 36, "GITHUB CONTRIBUTIONS", c.sub),
          num.svg,
          `<text x="26" y="132" font-family="${FF.sans}" font-size="13.5" font-weight="600" fill="${c.fg}" class="fi" style="--d:.16s">${esc(`All-time contributions · ${stats.years}+ yrs on GitHub`)}</text>`,
          chips,
        ].join("");

        return { w, h, body, decor, bg: c.bg, r: R.card, title: `GitHub stats: ${fmtNum(stats.allTime.contributions)} contributions` };
      },
    },
  ];
}
