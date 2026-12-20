import { GUTTER, LOUD, R, ROW } from "../render/theme.mjs";
import { FF, measureText, truncate } from "../render/fonts.mjs";
import { esc, pill, sq } from "../render/svg.mjs";

export function tiles({ profile }) {
  return [
    {
      key: "hero",
      group: "hero",
      slot: "100%",
      w: ROW,
      href: profile.website || `https://github.com/${profile.handle}`,
      alt: `${profile.name}, ${profile.headline}`,
      draw() {
        const w = ROW;
        const h = 264;
        const innerW = w - GUTTER * 2;
        const innerH = h - GUTTER * 2;
        const c = LOUD.hero;

        // Geometric terminal-inspired decorative grid & shapes on the right
        const decorLines = [];
        for (let gx = 540; gx <= innerW; gx += 28) {
          decorLines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="${innerH}" stroke="${c.accent}" stroke-opacity="0.06" stroke-width="1"/>`);
        }
        for (let gy = 24; gy <= innerH; gy += 28) {
          decorLines.push(`<line x1="540" y1="${gy}" x2="${innerW}" y2="${gy}" stroke="${c.accent}" stroke-opacity="0.06" stroke-width="1"/>`);
        }
        const decor = [
          `<g transform="translate(${GUTTER},${GUTTER})">`,
          ...decorLines,
          sq(640, -34, 180, 180, 44, `fill="${c.accent}" fill-opacity="0.11" class="pop" style="--d:.12s"`),
          sq(735, 96, 175, 175, 44, `fill="${c.secondary}" fill-opacity="0.10" class="pop" style="--d:.22s"`),
          sq(596, 138, 108, 108, 28, `fill="none" stroke="${c.accent}" stroke-opacity="0.22" stroke-width="1.5" class="pop" style="--d:.28s"`),
          `</g>`,
        ].join("");

        const pAvail = pill(32, 28, 28, profile.availability.toUpperCase(), {
          bg: "#1A2116",
          fg: c.accent,
          stroke: "#344720",
          dot: c.accent,
        });
        const pLoc = pill(32 + pAvail.w + 10, 28, 28, profile.location.toUpperCase(), {
          bg: "#1A1E24",
          fg: c.sub,
          stroke: "#2C333D",
        });

        const handleLabel = `@${profile.handle} // ML & AI`;
        const handleW = measureText(handleLabel, 11.5, "mono", 500);

        const name = profile.name;
        const nameW = measureText(name, 52, "display", 800);
        const headline = truncate(profile.headline, 640, 20, "sans", 600);
        const tagline = truncate(profile.tagline, 660, 14, "sans", 400);

        const siteText = (profile.website || "").replace(/^https?:\/\//, "");
        const pSite = siteText
          ? pill(innerW - 32 - Math.ceil(measureText(`${siteText} ->`, 11.5, "mono", 500) + 26), innerH - 54, 30, `${siteText} ->`, {
              bg: "#1B2126",
              fg: c.fg,
              stroke: "#303942",
              fontSize: 11.5,
              padX: 13,
            })
          : { svg: "" };

        const body = [
          `<g class="fi" style="--d:.04s">${pAvail.svg}${pLoc.svg}</g>`,
          `<text x="${innerW - 32 - handleW}" y="46" font-family="${FF.mono}" font-size="11.5" font-weight="500" fill="${c.secondary}" class="fi" style="--d:.08s">${esc(handleLabel)}</text>`,
          `<g class="fi" style="--d:.12s">`,
          `<text x="32" y="128" font-family="${FF.display}" font-size="52" font-weight="800" fill="${c.fg}">${esc(name)}</text>`,
          `<text x="${34 + nameW}" y="128" font-family="${FF.display}" font-size="52" font-weight="800" fill="${c.accent}">.</text>`,
          `</g>`,
          `<text x="32" y="164" font-family="${FF.sans}" font-size="20" font-weight="600" fill="${c.accent}" class="fi" style="--d:.18s">${esc(headline)}</text>`,
          `<text x="32" y="196" font-family="${FF.sans}" font-size="14" font-weight="400" fill="${c.sub}" class="fi" style="--d:.24s">${esc(tagline)}</text>`,
          `<text x="32" y="${innerH - 34}" font-family="${FF.mono}" font-size="11" font-weight="500" fill="#7D8590" class="fi" style="--d:.3s">${esc(`${profile.current.role} · ${profile.current.company}`)}</text>`,
          `<g class="fi" style="--d:.32s">${pSite.svg}</g>`,
        ].join("");

        return { w, h, body, decor, bg: c.bg, stroke: "#232930", r: R.card, title: `${profile.name} — ${profile.headline}` };
      },
    },
  ];
}
