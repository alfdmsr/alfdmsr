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
        const chartX = 42;
        const chartW = innerW - 84;
        const topY = 104;
        const baseY = innerH - 42;
        const plotH = baseY - topY;
        const n = (v) => Number(v.toFixed(1));

        const pts = yearly.map((item, i) => {
          const x = yearly.length > 1 ? chartX + (i / (yearly.length - 1)) * chartW : chartX + chartW / 2;
          const y = baseY - (item.contributions / maxVal) * plotH;
          const isPeak = item.year === peak.year && peak.contributions > 0;
          return { ...item, x: n(x), y: n(y), isPeak };
        });

        const gridYs = [topY, n(topY + plotH / 2)];
        const guides = gridYs
          .map(
            (gy) =>
              `<line x1="${chartX - 12}" y1="${gy}" x2="${chartX + chartW + 12}" y2="${gy}" stroke="${c.fg}" stroke-opacity="0.1" stroke-width="1" stroke-dasharray="3 4"/>`
          )
          .join("");

        const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
        let totalLen = 0;
        for (let i = 1; i < pts.length; i++) {
          totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        }
        totalLen = Math.ceil(totalLen + 4);
        const areaD =
          pts.length > 1
            ? `${lineD} L${pts[pts.length - 1].x} ${baseY} L${pts[0].x} ${baseY} Z`
            : "";

        const areaSvg = areaD
          ? [
              `<defs><linearGradient id="histArea" x1="0" y1="0" x2="0" y2="1">`,
              `<stop offset="0%" stop-color="${c.accent}" stop-opacity="0.24"/>`,
              `<stop offset="100%" stop-color="${c.accent}" stop-opacity="0.02"/>`,
              `</linearGradient></defs>`,
              `<path d="${areaD}" fill="url(#histArea)" class="cell" style="--d:.16s"/>`,
            ].join("")
          : "";

        const lineSvg =
          pts.length > 1
            ? `<path d="${lineD}" fill="none" stroke="${c.fg}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="line-draw" style="--len:${totalLen};--d:.14s"/>`
            : "";

        const pointsSvg = pts
          .map((p, i) => {
            const valStr = fmtNum(p.contributions);
            const valW = measureText(valStr, 10.5, "mono", 500);
            const yrStr = String(p.year);
            const yrW = measureText(yrStr, 11, "mono", 500);
            const dropLine = `<line x1="${p.x}" y1="${p.y}" x2="${p.x}" y2="${baseY}" stroke="${p.isPeak ? c.accent : c.fg}" stroke-opacity="${p.isPeak ? "0.35" : "0.14"}" stroke-width="1" stroke-dasharray="2 3"/>`;
            const dot = p.isPeak
              ? `<circle cx="${p.x}" cy="${p.y}" r="8.5" fill="${c.accent}" fill-opacity="0.22" class="pop" style="--d:${(0.28 + i * 0.05).toFixed(2)}s"/>` +
                `<circle cx="${p.x}" cy="${p.y}" r="4.8" fill="${c.accent}" stroke="${c.bg}" stroke-width="2" class="pop" style="--d:${(0.26 + i * 0.05).toFixed(2)}s"/>`
              : `<circle cx="${p.x}" cy="${p.y}" r="4" fill="${c.fg}" stroke="${c.bg}" stroke-width="2" class="pop" style="--d:${(0.22 + i * 0.05).toFixed(2)}s"/>`;
            return [
              `<g>`,
              dropLine,
              dot,
              `<text x="${n(p.x - valW / 2)}" y="${n(p.y - (p.isPeak ? 15 : 13))}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${p.isPeak ? c.accent : c.sub}" class="fi" style="--d:${(0.28 + i * 0.05).toFixed(2)}s">${esc(valStr)}</text>`,
              `<text x="${n(p.x - yrW / 2)}" y="${baseY + 20}" font-family="${FF.mono}" font-size="11" font-weight="500" fill="${p.isPeak ? c.fg : c.sub}">${esc(yrStr)}</text>`,
              `</g>`,
            ].join("");
          })
          .join("");

        const body = [
          eyebrow(26, 36, "YEARLY MOMENTUM", c.sub),
          peakBadge.svg,
          `<text x="26" y="64" font-family="${FF.display}" font-size="17" font-weight="800" fill="${c.fg}" class="fi" style="--d:.06s">${esc(`${yearly[0]?.year || 2021} - ${yearly[yearly.length - 1]?.year || 2026} trajectory`)}</text>`,
          guides,
          `<line x1="${chartX - 12}" y1="${baseY}" x2="${chartX + chartW + 12}" y2="${baseY}" stroke="${c.fg}" stroke-opacity="0.22" stroke-width="1"/>`,
          areaSvg,
          lineSvg,
          pointsSvg,
        ].join("");

        return { w, h, body, decor, bg: c.bg, r: R.card, title: `Yearly contributions trajectory` };
      },
    },
  ];
}
