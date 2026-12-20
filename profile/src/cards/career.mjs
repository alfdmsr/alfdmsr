import { GROUP, GUTTER, R, ROW } from "../render/theme.mjs";
import { FF, measureText, truncate } from "../render/fonts.mjs";
import { esc, pill, sq } from "../render/svg.mjs";
import { eyebrow, fmtPeriod } from "./kit.mjs";

export function tiles({ profile }) {
  const w = ROW / 2;
  const h = 368;

  return [
    {
      key: "experience",
      group: "career",
      slot: "50%",
      w,
      href: profile.linkedin?.experience || `https://github.com/${profile.handle}`,
      alt: `Experience: ${profile.experience.map((e) => `${e.role} at ${e.company}`).join("; ")}`,
      draw(theme) {
        const innerW = w - GUTTER * 2;
        const accent = GROUP.career[theme.name];
        const items = profile.experience.slice(0, 3);

        const railX = 33;
        const startY = 74;
        const stepY = 92;

        const rows = items
          .map((e, i) => {
            const y = startY + i * stepY;
            const period = fmtPeriod(e.start, e.end);
            const periodW = measureText(period, 10.5, "mono", 500);
            const roleText = truncate(e.role, innerW - 60 - periodW - 14, 14.5, "display", 800);
            const companyText = truncate(e.company, innerW - 76, 12.5, "sans", 600);
            const hiText = truncate(e.highlights?.[0] || "", innerW - 76, 11.5, "sans", 400);
            return [
              `<g class="fi" style="--d:${(0.08 + i * 0.08).toFixed(2)}s">`,
              `<circle cx="${railX}" cy="${y + 4}" r="5" fill="${i === 0 ? accent : theme.tile}" stroke="${accent}" stroke-width="2"/>`,
              `<text x="52" y="${y + 8}" font-family="${FF.display}" font-size="14.5" font-weight="800" fill="${theme.text}">${esc(roleText)}</text>`,
              `<text x="${innerW - 24 - periodW}" y="${y + 7}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.faint}">${esc(period)}</text>`,
              `<text x="52" y="${y + 28}" font-family="${FF.sans}" font-size="12.5" font-weight="600" fill="${accent}">${esc(companyText)}</text>`,
              hiText
                ? `<text x="52" y="${y + 47}" font-family="${FF.sans}" font-size="11.5" font-weight="400" fill="${theme.muted}">${esc(hiText)}</text>`
                : "",
              `</g>`,
            ].join("");
          })
          .join("");

        const lineEndY = startY + (items.length - 1) * stepY + 4;
        const body = [
          eyebrow(26, 36, "EXPERIENCE & LEADERSHIP", accent),
          `<line x1="${railX}" y1="${startY + 4}" x2="${railX}" y2="${lineEndY}" stroke="${theme.stroke}" stroke-width="2"/>`,
          rows,
        ].join("");

        return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card, title: "Experience & Leadership" };
      },
    },
    {
      key: "education",
      group: "career",
      slot: "50%",
      w,
      href: profile.linkedin?.certifications || profile.website || `https://github.com/${profile.handle}`,
      alt: `Education & Honors: ${profile.education[0]?.school} and ${profile.certifications.length} awards & certifications`,
      draw(theme) {
        const innerW = w - GUTTER * 2;
        const accent = GROUP.career[theme.name];
        const edu = profile.education[0];

        const eduBox = edu
          ? [
              sq(24, 52, innerW - 48, 72, R.tile, `fill="${theme.tile}" stroke="${theme.stroke}" stroke-width="1"`),
              `<text x="38" y="78" font-family="${FF.display}" font-size="14" font-weight="800" fill="${theme.text}">${esc(truncate(edu.school, innerW - 150, 14, "display", 800))}</text>`,
              `<text x="${innerW - 38 - measureText(edu.year, 10.5, "mono", 500)}" y="77" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${accent}">${esc(edu.year)}</text>`,
              `<text x="38" y="101" font-family="${FF.sans}" font-size="12" font-weight="400" fill="${theme.muted}">${esc(truncate(edu.degree, innerW - 76, 12, "sans", 400))}</text>`,
            ].join("")
          : "";

        const certs = profile.certifications || [];
        const shown = certs.slice(0, 4);
        const overflow = certs.length - shown.length;

        const certRows = shown
          .map((cert, i) => {
            const y = 172 + i * 42;
            const yrW = measureText(cert.year || "", 10.5, "mono", 500);
            const titleText = truncate(cert.name, innerW - 74 - yrW, 12.5, "sans", 600);
            const issuerText = truncate(cert.issuer || "", innerW - 74, 11, "mono", 500);
            return [
              `<g class="fi" style="--d:${(0.1 + i * 0.06).toFixed(2)}s">`,
              `<circle cx="31" cy="${y - 4}" r="3" fill="${accent}"/>`,
              `<text x="42" y="${y}" font-family="${FF.sans}" font-size="12.5" font-weight="600" fill="${theme.text}">${esc(titleText)}</text>`,
              `<text x="${innerW - 24 - yrW}" y="${y}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.faint}">${esc(cert.year || "")}</text>`,
              `<text x="42" y="${y + 16}" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.muted}">${esc(issuerText)}</text>`,
              `</g>`,
            ].join("");
          })
          .join("");

        const morePill =
          overflow > 0
            ? pill(innerW - 24 - Math.ceil(measureText(`+${overflow} MORE`, 10, "mono", 500) + 20), 137, 20, `+${overflow} MORE`, {
                bg: theme.pillBg,
                fg: accent,
                fontSize: 10,
                padX: 10,
              }).svg
            : "";

        const body = [
          eyebrow(26, 36, "EDUCATION", accent),
          eduBox,
          eyebrow(26, 151, "AWARDS & CERTIFICATIONS", accent),
          morePill,
          certRows,
        ].join("");

        return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card, title: "Education, Awards & Certifications" };
      },
    },
  ];
}
