import { GUTTER, R, ROW } from "../render/theme.mjs";
import { FF, measureText } from "../render/fonts.mjs";
import { esc, sq } from "../render/svg.mjs";

export function eyebrow(x, y, text, color) {
  return `<text x="${x}" y="${y}" font-family="${FF.mono}" font-size="11" font-weight="500" letter-spacing="1.2" fill="${color}">${esc(text.toUpperCase())}</text>`;
}

export function sectionHeaderTile(key, label, sublabel, accentPair) {
  return {
    key,
    group: key,
    slot: "100%",
    w: ROW,
    alt: label,
    draw(theme) {
      const innerW = ROW - GUTTER * 2;
      const h = 58;
      const innerH = h - GUTTER * 2;
      const accent = accentPair[theme.name];
      const titleW = measureText(label, 18, "display", 800);
      const body = [
        `<circle cx="24" cy="${innerH / 2}" r="4.5" fill="${accent}"/>`,
        `<text x="38" y="${innerH / 2 + 6}" font-family="${FF.display}" font-size="18" font-weight="800" fill="${theme.text}">${esc(label)}</text>`,
        sublabel
          ? `<text x="${Math.ceil(48 + titleW)}" y="${innerH / 2 + 4}" font-family="${FF.mono}" font-size="11" font-weight="500" fill="${theme.faint}">${esc(sublabel)}</text>`
          : "",
        `<line x1="${Math.min(innerW - 24, Math.ceil(56 + titleW + (sublabel ? measureText(sublabel, 11, "mono", 500) : 0)))}" y1="${innerH / 2}" x2="${innerW - 20}" y2="${innerH / 2}" stroke="${theme.stroke}" stroke-width="1"/>`,
      ].join("");
      return { w: ROW, h, body, bg: theme.surface, stroke: theme.stroke, r: R.tile, title: label };
    },
  };
}

export function stackChips(x, y, items, { bg, fg, stroke = null, maxWidth = 380 } = {}) {
  let cx = x;
  const out = [];
  const h = 22;
  const strokeAttr = stroke ? ` stroke="${stroke}" stroke-width="1"` : "";
  for (const label of items) {
    const tw = measureText(label, 10.5, "mono", 500);
    const w = Math.ceil(tw + 16);
    if (cx + w > x + maxWidth) break;
    out.push(
      sq(cx, y, w, h, R.chip, `fill="${bg}"${strokeAttr}`) +
      `<text x="${cx + 8}" y="${y + 14.5}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${fg}">${esc(label)}</text>`
    );
    cx += w + 6;
  }
  return out.join("");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function fmtYM(ym) {
  if (!ym) return "Present";
  const [y, m] = String(ym).split("-");
  const mi = Number(m) - 1;
  return mi >= 0 && mi < 12 ? `${MONTHS[mi]} ${y}` : ym;
}

export function fmtPeriod(start, end) {
  if (start?.endsWith("-01") && end?.endsWith("-12") && start.slice(0, 4) === end.slice(0, 4)) {
    return start.slice(0, 4);
  }
  return `${fmtYM(start)} - ${fmtYM(end)}`;
}
