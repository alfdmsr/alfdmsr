import { GUTTER, LOUD, R, ROW } from "../render/theme.mjs";
import { FF, measureText } from "../render/fonts.mjs";
import { esc, fmtNum } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

const n = (v) => Number(v.toFixed(2));

function star4(cx, cy, r, attrs = "") {
  const d = [
    `M${n(cx)} ${n(cy - r)}`,
    `Q${n(cx)} ${n(cy)} ${n(cx + r)} ${n(cy)}`,
    `Q${n(cx)} ${n(cy)} ${n(cx)} ${n(cy + r)}`,
    `Q${n(cx)} ${n(cy)} ${n(cx - r)} ${n(cy)}`,
    `Q${n(cx)} ${n(cy)} ${n(cx)} ${n(cy - r)}Z`,
  ].join("");
  return `<path d="${d}"${attrs ? " " + attrs : ""}/>`;
}

// Monotone cubic Hermite spline (Fritsch-Carlson) — silky smooth with zero overshoot.
function monotoneCurve(pts) {
  const len = pts.length;
  if (len === 0) return { d: "", length: 0 };
  if (len === 1) return { d: `M${pts[0].x} ${pts[0].y}`, length: 0 };

  const dx = [];
  const dy = [];
  const slope = [];
  for (let i = 0; i < len - 1; i++) {
    dx.push(pts[i + 1].x - pts[i].x);
    dy.push(pts[i + 1].y - pts[i].y);
    slope.push(dx[i] === 0 ? 0 : dy[i] / dx[i]);
  }

  const m = new Array(len).fill(0);
  m[0] = slope[0];
  m[len - 1] = slope[len - 2];
  for (let i = 1; i < len - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i]);
    }
  }
  for (let i = 0; i < len - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / slope[i];
      const b = m[i + 1] / slope[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const s = 3 / h;
        m[i] = s * a * slope[i];
        m[i + 1] = s * b * slope[i];
      }
    }
  }

  const segs = [`M${n(pts[0].x)} ${n(pts[0].y)}`];
  let totalLen = 0;
  for (let i = 0; i < len - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const h = dx[i];
    const c1x = p0.x + h / 3;
    const c1y = p0.y + (m[i] * h) / 3;
    const c2x = p1.x - h / 3;
    const c2y = p1.y - (m[i + 1] * h) / 3;
    segs.push(`C${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(p1.x)} ${n(p1.y)}`);

    let px = p0.x;
    let py = p0.y;
    const steps = 12;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      const bx = u * u * u * p0.x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * p1.x;
      const by = u * u * u * p0.y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * p1.y;
      totalLen += Math.hypot(bx - px, by - py);
      px = bx;
      py = by;
    }
  }

  return { d: segs.join(" "), length: Math.ceil(totalLen + 6) };
}

export function tiles({ profile, stats }) {
  const w = ROW / 2;
  const h = 250;
  const yearly = (stats.yearly || []).slice(-6);
  const firstYear = yearly[0]?.year || 2021;
  const peak = yearly.reduce((best, y) => (y.contributions > best.contributions ? y : best), { year: "", contributions: 0 });

  // Compare peak year against the most recent earlier active year
  const prevActive = [...yearly]
    .reverse()
    .find((y) => y.year < peak.year && y.contributions > 0);
  let compareLine = `${fmtNum(stats.allTime?.contributions || peak.contributions)} total contributions`;
  if (prevActive && peak.contributions > prevActive.contributions) {
    const ratio = peak.contributions / prevActive.contributions;
    if (ratio >= 2) {
      const mult = ratio >= 10 ? Math.round(ratio) : ratio.toFixed(1).replace(/\.0$/, "");
      compareLine = `${mult}x more than ${prevActive.year}`;
    } else {
      const pct = Math.round(((peak.contributions - prevActive.contributions) / prevActive.contributions) * 100);
      compareLine = `+${pct}% vs ${prevActive.year}`;
    }
  }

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

        // Warm amber gradient + dot matrix + twin 4-point sparkle stars
        const dots = [];
        for (let r = 0; r < 3; r++) {
          for (let col = 0; col < 4; col++) {
            dots.push(`<circle cx="${302 + col * 11}" cy="${24 + r * 11}" r="1.5" fill="${c.fg}" fill-opacity="0.18"/>`);
          }
        }
        const decor = [
          `<defs><linearGradient id="histBg" x1="0" y1="0" x2="1" y2="1">`,
          `<stop offset="0%" stop-color="#FFC75F"/>`,
          `<stop offset="100%" stop-color="#FF9F38"/>`,
          `</linearGradient></defs>`,
          `<g transform="translate(${GUTTER},${GUTTER})">`,
          `<rect x="0" y="0" width="${innerW}" height="${innerH}" fill="url(#histBg)"/>`,
          ...dots,
          star4(384, 52, 23, `fill="${c.accent}" class="pop" style="--d:.12s"`),
          star4(334, 116, 9.5, `fill="${c.fg}" class="pop" style="--d:.24s"`),
          `</g>`,
        ].join("");

        const maxVal = Math.max(1, ...yearly.map((y) => y.contributions));
        const chartX = 34;
        const chartW = innerW - 68;
        const topY = 128;
        const baseY = innerH - 36;
        const plotH = baseY - topY;

        const pts = yearly.map((item, i) => {
          const x = yearly.length > 1 ? chartX + (i / (yearly.length - 1)) * chartW : chartX + chartW / 2;
          const y = baseY - (item.contributions / maxVal) * plotH;
          const isPeak = item.year === peak.year && peak.contributions > 0;
          return { ...item, x: n(x), y: n(y), isPeak };
        });

        const { d: curveD, length: curveLen } = monotoneCurve(pts);
        const areaD =
          pts.length > 1
            ? `${curveD} L${pts[pts.length - 1].x} ${baseY} L${pts[0].x} ${baseY} Z`
            : "";

        const areaSvg = areaD
          ? [
              `<defs><linearGradient id="histArea" x1="0" y1="0" x2="0" y2="1">`,
              `<stop offset="0%" stop-color="${c.fg}" stop-opacity="0.18"/>`,
              `<stop offset="100%" stop-color="${c.fg}" stop-opacity="0.01"/>`,
              `</linearGradient></defs>`,
              `<path d="${areaD}" fill="url(#histArea)" class="cell" style="--d:.18s"/>`,
            ].join("")
          : "";

        const lineSvg =
          pts.length > 1
            ? `<path d="${curveD}" fill="none" stroke="${c.fg}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="line-draw" style="--len:${curveLen};--d:.14s"/>`
            : "";

        const pointsSvg = pts
          .map((p, i) => {
            const yrStr = `'${String(p.year).slice(-2)}`;
            const yrW = measureText(yrStr, 10.5, "mono", 500);
            const dot = p.isPeak
              ? `<circle cx="${p.x}" cy="${p.y}" r="6" fill="${c.accent}" stroke="#FFAA44" stroke-width="2" class="pop" style="--d:${(0.32 + i * 0.04).toFixed(2)}s"/>`
              : `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="${c.fg}" stroke="#FFB54B" stroke-width="2.2" class="pop" style="--d:${(0.22 + i * 0.04).toFixed(2)}s"/>`;
            return [
              `<g>`,
              dot,
              `<text x="${n(p.x - yrW / 2)}" y="${baseY + 20}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${p.isPeak ? c.fg : c.sub}">${esc(yrStr)}</text>`,
              `</g>`,
            ].join("");
          })
          .join("");

        const body = [
          eyebrow(26, 30, `CONTRIBUTIONS PER YEAR · SINCE ${firstYear}`, c.sub),
          `<text x="24" y="82" font-family="${FF.display}" font-size="54" font-weight="800" letter-spacing="-1.5" fill="${c.fg}" class="fi" style="--d:.06s">${esc(String(peak.year || firstYear))}</text>`,
          `<text x="26" y="106" font-family="${FF.display}" font-size="16.5" font-weight="800" fill="${c.fg}" class="fi" style="--d:.10s">${esc(`was the big one: ${fmtNum(peak.contributions)}`)}</text>`,
          `<text x="26" y="125" font-family="${FF.mono}" font-size="11" font-weight="500" fill="${c.sub}" class="fi" style="--d:.14s">${esc(compareLine)}</text>`,
          `<line x1="${chartX}" y1="${baseY}" x2="${chartX + chartW}" y2="${baseY}" stroke="${c.fg}" stroke-opacity="0.16" stroke-width="1"/>`,
          areaSvg,
          lineSvg,
          pointsSvg,
        ].join("");

        return { w, h, body, decor, bg: c.bg, r: R.card, title: `Yearly contributions trajectory` };
      },
    },
  ];
}
