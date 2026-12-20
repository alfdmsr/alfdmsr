import { GROUP, GUTTER, R, ROW } from "../render/theme.mjs";
import { FF } from "../render/fonts.mjs";
import { esc, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

const ROW_LABELS = {
  ai_ml: "AI & ML",
  systems: "SYSTEMS & BACKEND",
  tools: "MLOPS & HARDWARE",
};

export function tiles({ profile, icons }) {
  const groups = Object.entries(profile.skillicons || {})
    .map(([k, v]) => ({
      key: k,
      label: ROW_LABELS[k] || k.toUpperCase(),
      items: String(v)
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    }))
    .filter((g) => g.items.length);

  if (!groups.length) return [];

  const allNames = groups.flatMap((g) => g.items).join(", ");
  const w = ROW;
  const rowH = 74;
  const h = 68 + groups.length * rowH + 16;

  return [
    {
      key: "stack",
      group: "stack",
      slot: "100%",
      w,
      alt: `Tech stack: ${allNames}`,
      draw(theme) {
        const innerW = w - GUTTER * 2;
        const accent = GROUP.stack[theme.name];
        const iconSize = 46;
        const iconGap = 16;

        const rows = groups
          .map((g, gi) => {
            const ry = 54 + gi * rowH;
            const iconStartX = 216;
            const rendered = g.items
              .map((name, ii) => {
                const ic = icons?.[theme.name]?.[name];
                const ix = iconStartX + ii * (iconSize + iconGap);
                const iy = ry + 10;
                if (ic) {
                  return `<g class="pop" style="--d:${(0.06 + gi * 0.08 + ii * 0.03).toFixed(2)}s"><svg x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" viewBox="${ic.viewBox}">${ic.inner}</svg></g>`;
                }
                return [
                  sq(ix, iy, iconSize, iconSize, R.chip + 2, `fill="${theme.pillBg}" stroke="${theme.stroke}" stroke-width="1"`),
                  `<text x="${ix + iconSize / 2}" y="${iy + 26}" text-anchor="middle" font-family="${FF.mono}" font-size="9.5" font-weight="500" fill="${theme.muted}">${esc(name.slice(0, 5))}</text>`,
                ].join("");
              })
              .join("");

            return [
              sq(24, ry, innerW - 48, 66, R.tile, `fill="${theme.tile}" stroke="${theme.stroke}" stroke-width="1"`),
              `<text x="42" y="${ry + 37}" font-family="${FF.mono}" font-size="11" font-weight="500" letter-spacing="0.9" fill="${theme.muted}">${esc(g.label)}</text>`,
              rendered,
            ].join("");
          })
          .join("");

        const body = [
          eyebrow(26, 36, "TECH STACK & TOOLBOX", accent),
          rows,
        ].join("");

        return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card, title: "Tech stack and toolbox" };
      },
    },
  ];
}
