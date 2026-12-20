import { GROUP, GUTTER, R, ROW } from "../render/theme.mjs";
import { FF, truncate } from "../render/fonts.mjs";
import { esc, sq } from "../render/svg.mjs";
import { sectionHeaderTile } from "./kit.mjs";

export function tiles({ profile, socialGlyphs }) {
  const socials = profile.socials || [];
  if (!socials.length) return [];

  const header = sectionHeaderTile("h-connect", "Connect", `${socials.length} CHANNELS`, GROUP.socials);
  const cols = socials.length <= 4 ? socials.length : 4;
  const w = ROW / cols;
  const slot = cols === 4 ? "25%" : cols === 3 ? "33.33%" : cols === 2 ? "50%" : "100%";
  const h = 114;

  const cards = socials.map((s, idx) => {
    const key = `social-${String(s.icon || s.label).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const pathD = socialGlyphs[s.icon] || socialGlyphs.website;
    return {
      key,
      group: "socials",
      slot,
      w,
      href: s.url,
      alt: `${s.label}: ${s.handle || s.url}`,
      draw(theme) {
        const innerW = w - GUTTER * 2;
        const accent = GROUP.socials[theme.name];
        const iconBg = theme.name === "dark" ? "#22291E" : "#EEF0FF";

        const body = [
          `<g class="fi" style="--d:${(0.05 + idx * 0.05).toFixed(2)}s">`,
          sq(20, 18, 36, 36, R.chip + 4, `fill="${iconBg}"`),
          `<g transform="translate(29,27) scale(0.75)"><path d="${pathD}" fill="${accent}"/></g>`,
          `<text x="${innerW - 28}" y="38" font-family="${FF.mono}" font-size="13" font-weight="500" fill="${theme.faint}">-&gt;</text>`,
          `<text x="20" y="74" font-family="${FF.display}" font-size="14.5" font-weight="800" fill="${theme.text}">${esc(truncate(s.label, innerW - 40, 14.5, "display", 800))}</text>`,
          `<text x="20" y="92" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.muted}">${esc(truncate(s.handle || "", innerW - 40, 10.5, "mono", 500))}</text>`,
          `</g>`,
        ].join("");

        return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card - 8, title: s.label };
      },
    };
  });

  return [header, ...cards];
}
