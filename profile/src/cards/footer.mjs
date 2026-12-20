import { GUTTER, LOUD, PAL, R, ROW } from "../render/theme.mjs";
import { FF, measureText } from "../render/fonts.mjs";
import { esc, sq } from "../render/svg.mjs";
import { eyebrow } from "./kit.mjs";

export function tiles({ profile }) {
  const c = LOUD.footer;
  const linkedinUrl =
    profile.socials?.find((s) => s.icon === "linkedin")?.url || `https://github.com/${profile.handle}`;

  const banner = {
    key: "footer",
    group: "footer",
    slot: "100%",
    w: ROW,
    href: `mailto:${profile.email}`,
    alt: "Let's build something together",
    draw() {
      const w = ROW;
      const h = 136;
      const innerW = w - GUTTER * 2;
      const innerH = h - GUTTER * 2;

      const decor = [
        `<g transform="translate(${GUTTER},${GUTTER})">`,
        sq(678, -28, 160, 160, 40, `fill="${PAL.lime}" fill-opacity="0.11" class="pop" style="--d:.1s"`),
        sq(758, 42, 130, 130, 32, `fill="${PAL.cyan}" fill-opacity="0.11" class="pop" style="--d:.18s"`),
        `</g>`,
      ].join("");

      const body = [
        eyebrow(30, 36, "READY TO COLLABORATE", c.accent),
        `<text x="30" y="76" font-family="${FF.display}" font-size="30" font-weight="800" fill="${c.fg}" class="fi" style="--d:.08s">Let&apos;s build something together.</text>`,
        `<text x="30" y="${innerH - 22}" font-family="${FF.mono}" font-size="11.5" font-weight="500" fill="${c.sub}" class="fi" style="--d:.16s">Machine Learning · Edge AI · MLOps · Research &amp; Engineering</text>`,
      ].join("");

      return { w, h, body, decor, bg: c.bg, stroke: "#232930", r: R.card, title: "Let's build something together" };
    },
  };

  const ctas = [
    { key: "cta-email", label: "EMAIL ME", sub: profile.email, href: `mailto:${profile.email}`, bg: PAL.lime, fg: PAL.ink, subFg: "#2A380F" },
    { key: "cta-website", label: "PORTFOLIO", sub: (profile.website || "").replace(/^https?:\/\//, ""), href: profile.website, bg: PAL.cyan, fg: PAL.ink, subFg: "#0B3B36" },
    { key: "cta-linkedin", label: "LINKEDIN", sub: "Connect with me", href: linkedinUrl, bg: PAL.indigo, fg: PAL.paper, subFg: "#D8D6FF" },
  ].map((btn, i) => ({
    key: btn.key,
    group: "cta",
    slot: "33.33%",
    w: ROW / 3,
    href: btn.href,
    alt: btn.label,
    draw() {
      const w = ROW / 3;
      const h = 72;
      const innerW = w - GUTTER * 2;
      const arrow = "->";
      const arrowW = measureText(arrow, 15, "mono", 500);
      const body = [
        `<g class="fi" style="--d:${(0.1 + i * 0.06).toFixed(2)}s">`,
        `<text x="22" y="29" font-family="${FF.display}" font-size="15.5" font-weight="800" fill="${btn.fg}">${esc(btn.label)}</text>`,
        `<text x="22" y="46" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${btn.subFg}">${esc(btn.sub)}</text>`,
        `<text x="${innerW - 22 - arrowW}" y="35" font-family="${FF.mono}" font-size="15" font-weight="500" fill="${btn.fg}">${esc(arrow)}</text>`,
        `</g>`,
      ].join("");
      return { w, h, body, bg: btn.bg, r: R.tile + 6, title: btn.label };
    },
  }));

  return [banner, ...ctas];
}
