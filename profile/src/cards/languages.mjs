import { GUTTER, LANG_COLORS, LOUD, R, ROW } from "../render/theme.mjs";
import { FF, measureText, truncate } from "../render/fonts.mjs";
import { esc, pill, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

export function tiles({ profile, stats }) {
  const w = ROW / 2;
  const h = 250;
  const langs = (stats.languages || []).slice(0, 6);
  const top = langs[0]?.name || "Python";

  return [
    {
      key: "languages",
      group: "languages",
      slot: "50%",
      w,
      href: `https://github.com/${profile.handle}?tab=repositories`,
      alt: `Top languages: ${langs.map((l) => `${l.name} ${l.pct}%`).join(", ")}`,
      draw() {
        const innerW = w - GUTTER * 2;
        const c = LOUD.languages;

        const decor = [
          `<g transform="translate(${GUTTER},${GUTTER})">`,
          sq(318, -32, 138, 138, 34, `fill="#FFFFFF" fill-opacity="0.18" class="pop" style="--d:.12s"`),
          `</g>`,
        ].join("");

        const topLabel = `TOP: ${top.toUpperCase()}`;
        const topW = Math.ceil(measureText(topLabel, 10.5, "mono", 500) + 24);
        const topBadge = pill(innerW - 26 - topW, 22, 24, topLabel, {
          bg: c.fg,
          fg: c.bg,
          fontSize: 10.5,
          padX: 12,
        });

        // Stacked proportional bar
        const barX = 26;
        const barY = 76;
        const barW = innerW - 52;
        const barH = 16;
        const barClip = "langBarClip";
        let bx = barX;
        const segments = langs.map((l, i) => {
          const segW = i === langs.length - 1 ? barX + barW - bx : Math.max(4, Math.round((l.pct / 100) * barW));
          const col = LANG_COLORS[l.name] || LANG_COLORS.default;
          const el = `<rect x="${bx}" y="${barY}" width="${Math.max(0, segW)}" height="${barH}" fill="${col}" class="bar-x" style="--d:${(0.1 + i * 0.05).toFixed(2)}s"/>`;
          bx += segW;
          return el;
        });

        // 2-column legend
        const colW = Math.floor((innerW - 52 - 16) / 2);
        const legend = langs
          .map((l, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const lx = 26 + col * (colW + 16);
            const ly = 114 + row * 38;
            const dotColor = LANG_COLORS[l.name] || LANG_COLORS.default;
            const pctStr = `${l.pct}%`;
            const pctW = measureText(pctStr, 13, "mono", 500);
            const nameText = truncate(l.name, colW - pctW - 32, 13, "sans", 600);
            return [
              `<g class="fi" style="--d:${(0.16 + i * 0.05).toFixed(2)}s">`,
              sq(lx, ly, colW, 30, R.chip + 2, `fill="#0E1012" fill-opacity="0.09"`),
              `<circle cx="${lx + 14}" cy="${ly + 15}" r="4.5" fill="${dotColor}" stroke="#0E1012" stroke-opacity="0.2" stroke-width="1"/>`,
              `<text x="${lx + 26}" y="${ly + 19.5}" font-family="${FF.sans}" font-size="13" font-weight="600" fill="${c.fg}">${esc(nameText)}</text>`,
              `<text x="${lx + colW - 10 - pctW}" y="${ly + 19.5}" font-family="${FF.mono}" font-size="12.5" font-weight="500" fill="${c.sub}">${esc(pctStr)}</text>`,
              `</g>`,
            ].join("");
          })
          .join("");

        const body = [
          eyebrow(26, 36, "LANGUAGE MIX", c.sub),
          topBadge.svg,
          `<text x="26" y="64" font-family="${FF.display}" font-size="17" font-weight="800" fill="${c.fg}" class="fi" style="--d:.06s">Commit &amp; codebase breakdown</text>`,
          `<defs><clipPath id="${barClip}">${sq(barX, barY, barW, barH, barH / 2)}</clipPath></defs>`,
          `<g clip-path="url(#${barClip})">${sq(barX, barY, barW, barH, barH / 2, `fill="rgba(14,16,18,0.12)"`)}${segments.join("")}</g>`,
          legend,
        ].join("");

        return { w, h, body, decor, bg: c.bg, r: R.card, title: `Top languages: ${top}` };
      },
    },
  ];
}
