import { GUTTER, LOUD, R, ROW } from "../render/theme.mjs";
import { FF, measureText } from "../render/fonts.mjs";
import { esc, fmtNum, pill, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

export function tiles({ profile, stats }) {
  const w = ROW / 2;
  const h = 250;
  const yearly = (stats.yearly || []).slice(-6);
  const peak = yearly.reduce((best, y) => (y.contributions > best.contributions ? y : best), { year: "", contributions: 0 });

  return [
    {
      key: "history",
      group: "languages",
      slot: "50%",
      w,
      href: `https://github.com/${profile.handle}`,
      alt: `Yearly GitHub contributions, peak year ${peak.year} with ${fmtNum(peak.contributions)} contributions`,
      draw() {
        const innerW = w - GUTTER * 2;
        const innerH = h - GUTTER * 2;
        const c = LOUD.history;

        const decor = [
          `<g transform="translate(${GUTTER},${GUTTER})">`,
          sq(316, -34, 140, 140, 34, `fill="#FFFFFF" fill-opacity="0.16" class="pop" style="--d:.12s"`),
          `</g>`,
        ].join("");

        const peakLabel = peak.year ? `PEAK ${peak.year}` : "HISTORY";
        const peakW = Math.ceil(measureText(peakLabel, 10.5, "mono", 500) + 24);
        const peakBadge = pill(innerW - 26 - peakW, 22, 24, peakLabel, {
          bg: c.fg,
          fg: c.bg,
          fontSize: 10.5,
          padX: 12,
        });

        const maxVal = Math.max(1, ...yearly.map((y) => y.contributions));
        const chartX = 26;
        const chartW = innerW - 52;
        const baseY = innerH - 42;
        const maxBarH = 104;
        const gap = 12;
        const barW = Math.floor((chartW - gap * Math.max(0, yearly.length - 1)) / Math.max(1, yearly.length));

        const bars = yearly
          .map((item, i) => {
            const bh = Math.max(8, Math.round((item.contributions / maxVal) * maxBarH));
            const bx = chartX + i * (barW + gap);
            const by = baseY - bh;
            const isPeak = item.year === peak.year && peak.contributions > 0;
            const fill = isPeak ? c.accent : "rgba(14,16,18,0.82)";
            const valStr = fmtNum(item.contributions);
            const valW = measureText(valStr, 10.5, "mono", 500);
            const yrStr = String(item.year);
            const yrW = measureText(yrStr, 11, "mono", 500);
            return [
              `<g>`,
              sq(bx, by, barW, bh, Math.min(10, barW / 3), `fill="${fill}" class="bar-y" style="--d:${(0.12 + i * 0.06).toFixed(2)}s"`),
              `<text x="${bx + (barW - valW) / 2}" y="${by - 6}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${isPeak ? c.accent : c.sub}" class="fi" style="--d:${(0.24 + i * 0.05).toFixed(2)}s">${esc(valStr)}</text>`,
              `<text x="${bx + (barW - yrW) / 2}" y="${baseY + 20}" font-family="${FF.mono}" font-size="11" font-weight="500" fill="${isPeak ? c.fg : c.sub}">${esc(yrStr)}</text>`,
              `</g>`,
            ].join("");
          })
          .join("");

        const body = [
          eyebrow(26, 36, "YEARLY MOMENTUM", c.sub),
          peakBadge.svg,
          `<text x="26" y="64" font-family="${FF.display}" font-size="17" font-weight="800" fill="${c.fg}" class="fi" style="--d:.06s">${esc(`${yearly[0]?.year || 2021} - ${yearly[yearly.length - 1]?.year || 2026} trajectory`)}</text>`,
          `<line x1="${chartX}" y1="${baseY + 2}" x2="${chartX + chartW}" y2="${baseY + 2}" stroke="${c.fg}" stroke-opacity="0.16" stroke-width="1"/>`,
          bars,
        ].join("");

        return { w, h, body, decor, bg: c.bg, r: R.card, title: `Yearly contributions trajectory` };
      },
    },
  ];
}
