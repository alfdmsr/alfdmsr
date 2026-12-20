import { GUTTER, R } from "./theme.mjs";
import { FF, embedUsedFonts, measureText } from "./fonts.mjs";

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const n = (v) => Number(v.toFixed(2));

// Continuous-curvature squircle path (Apple-style smooth corners).
// For capsule pills (r >= min(w,h)/2), uses true semicircle arcs.
export function sqPath(x, y, w, h, r) {
  const maxR = Math.min(w, h) / 2;
  const cr = Math.min(Math.max(0, r), maxR);
  if (cr === 0) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  if (cr >= maxR - 0.1) {
    const d = n(cr);
    return [
      `M${n(x + cr)} ${n(y)}`,
      `H${n(x + w - cr)}`,
      `A${d} ${d} 0 0 1 ${n(x + w)} ${n(y + cr)}`,
      `V${n(y + h - cr)}`,
      `A${d} ${d} 0 0 1 ${n(x + w - cr)} ${n(y + h)}`,
      `H${n(x + cr)}`,
      `A${d} ${d} 0 0 1 ${n(x)} ${n(y + h - cr)}`,
      `V${n(y + cr)}`,
      `A${d} ${d} 0 0 1 ${n(x + cr)} ${n(y)}Z`,
    ].join("");
  }
  const a = Math.min(cr * 1.25, maxR);
  const c = a * 0.09;
  const x0 = x, x1 = x + w;
  const y0 = y, y1 = y + h;
  return [
    `M${n(x0 + a)} ${n(y0)}`,
    `H${n(x1 - a)}`,
    `C${n(x1 - c)} ${n(y0)} ${n(x1)} ${n(y0 + c)} ${n(x1)} ${n(y0 + a)}`,
    `V${n(y1 - a)}`,
    `C${n(x1)} ${n(y1 - c)} ${n(x1 - c)} ${n(y1)} ${n(x1 - a)} ${n(y1)}`,
    `H${n(x0 + a)}`,
    `C${n(x0 + c)} ${n(y1)} ${n(x0)} ${n(y1 - c)} ${n(x0)} ${n(y1 - a)}`,
    `V${n(y0 + a)}`,
    `C${n(x0)} ${n(y0 + c)} ${n(x0 + c)} ${n(y0)} ${n(x0 + a)} ${n(y0)}Z`,
  ].join("");
}

export function sq(x, y, w, h, r, attrs = "") {
  return `<path d="${sqPath(x, y, w, h, r)}"${attrs ? " " + attrs : ""}/>`;
}

export function pill(x, y, h, label, { bg, fg, stroke = null, fontSize = 11, padX = 12, dot = null } = {}) {
  const textW = measureText(label, fontSize, "mono", 500);
  const dotSpace = dot ? 13 : 0;
  const w = Math.ceil(textW + padX * 2 + dotSpace);
  const strokeAttr = stroke ? ` stroke="${stroke}" stroke-width="1"` : "";
  const dotEl = dot
    ? `<circle cx="${n(x + padX + 3)}" cy="${n(y + h / 2)}" r="3.5" fill="${dot}" class="pulse"/>`
    : "";
  const tx = x + padX + dotSpace;
  const ty = y + h / 2 + fontSize * 0.35;
  return {
    w,
    svg: `<g>${sq(x, y, w, h, h / 2, `fill="${bg}"${strokeAttr}`)}${dotEl}<text x="${n(tx)}" y="${n(ty)}" font-family="${FF.mono}" font-size="${fontSize}" font-weight="500" fill="${fg}">${esc(label)}</text></g>`,
  };
}

let animSeq = 0;
export function resetAnim() {
  animSeq = 0;
}

// Digit-roll odometer for hero KPI numbers. Final digit rests on baseline y.
export function rollNumber(x, y, value, { size = 48, fill = "#FFFFFF", delay = 0 } = {}) {
  const str = String(value);
  const lineH = Math.ceil(size * 1.15);
  let cx = x;
  const out = [];
  for (let idx = 0; idx < str.length; idx++) {
    const ch = str[idx];
    const cw = measureText(ch, size, "display", 800);
    if (/\d/.test(ch)) {
      const target = Number(ch);
      const id = `dr${++animSeq}`;
      const strip = [];
      for (let d = 0; d <= 9; d++) {
        const dy = y - (target - d) * lineH;
        strip.push(`<text x="${n(cx)}" y="${n(dy)}" font-family="${FF.display}" font-size="${size}" font-weight="800" fill="${fill}">${d}</text>`);
      }
      const fromPx = n((target === 0 ? 5 : target) * lineH);
      const dly = n(delay + idx * 0.06);
      out.push(
        `<defs><clipPath id="${id}"><rect x="${n(cx - 2)}" y="${n(y - size * 0.92)}" width="${n(cw + 4)}" height="${n(size * 1.1)}"/></clipPath></defs>` +
        `<g clip-path="url(#${id})"><g class="roll" style="--from:${fromPx}px;--d:${dly}s">${strip.join("")}</g></g>`
      );
    } else {
      out.push(`<text x="${n(cx)}" y="${n(y)}" font-family="${FF.display}" font-size="${size}" font-weight="800" fill="${fill}">${esc(ch)}</text>`);
    }
    cx += cw;
  }
  return { width: cx - x, svg: out.join("") };
}

export function fmtNum(num) {
  return Number(num || 0).toLocaleString("en-US");
}

const BASE_CSS = `
@keyframes liftIn{from{transform:translateY(5px)}to{transform:none}}
@keyframes rollUp{from{transform:translateY(var(--from,40px))}to{transform:none}}
@keyframes barGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes barRise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes lineDraw{from{stroke-dashoffset:var(--len,600)}to{stroke-dashoffset:0}}
@keyframes pop{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:scale(1)}}
@keyframes pulseDot{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes cellIn{from{opacity:0}to{opacity:1}}
.fi{animation:liftIn .45s cubic-bezier(.22,1,.36,1) var(--d,0s) both}
.roll{animation:rollUp .9s cubic-bezier(.16,1,.3,1) var(--d,0s) both}
.bar-x{transform-box:fill-box;transform-origin:left center;animation:barGrow .8s cubic-bezier(.22,1,.36,1) var(--d,.1s) both}
.bar-y{transform-box:fill-box;transform-origin:center bottom;animation:barRise .85s cubic-bezier(.22,1,.36,1) var(--d,.1s) both}
.line-draw{stroke-dasharray:var(--len,600);stroke-dashoffset:0;animation:lineDraw 1s cubic-bezier(.22,1,.36,1) var(--d,.12s) both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .55s cubic-bezier(.22,1,.36,1) var(--d,.1s) both}
.cell{animation:cellIn .35s ease var(--d,0s) both}
.pulse{animation:pulseDot 2.2s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

export async function svgCard(w, h, body, title, { bg, stroke = null, decor = "", r = R.card, extraCss = "" } = {}) {
  const fullW = w;
  const fullH = h;
  const innerX = GUTTER;
  const innerY = GUTTER;
  const innerW = w - GUTTER * 2;
  const innerH = h - GUTTER * 2;
  const clipId = `cardClip`;

  const fontCss = await embedUsedFonts(body);
  const strokePath = stroke
    ? sq(innerX + 0.5, innerY + 0.5, innerW - 1, innerH - 1, r, `fill="none" stroke="${stroke}" stroke-width="1"`)
    : "";

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fullW}" height="${fullH}" viewBox="0 0 ${fullW} ${fullH}" role="img" aria-label="${esc(title)}">`,
    `<title>${esc(title)}</title>`,
    `<style>${fontCss}${BASE_CSS}${extraCss}</style>`,
    `<defs><clipPath id="${clipId}">${sq(innerX, innerY, innerW, innerH, r)}</clipPath></defs>`,
    `<g clip-path="url(#${clipId})">`,
    sq(innerX, innerY, innerW, innerH, r, `fill="${bg}"`),
    decor,
    `<g transform="translate(${innerX},${innerY})">${body}</g>`,
    `</g>`,
    strokePath,
    `</svg>`,
  ].join("");
}
