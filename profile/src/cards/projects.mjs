import { GROUP, GUTTER, R, ROW } from "../render/theme.mjs";
import { FF, measureText, truncate, wrapText } from "../render/fonts.mjs";
import { esc, pill, sq } from "../render/svg.mjs";
import { sectionHeaderTile, stackChips } from "./kit.mjs";

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 42);

export function tiles({ profile, stats }) {
  const projects = profile.projects || [];
  if (!projects.length) return [];

  const header = sectionHeaderTile("h-projects", "Featured Projects", `${projects.length} SELECTED BUILDS`, GROUP.projects);
  const w = ROW / 2;
  const h = 180;

  const cards = projects.map((p, idx) => {
    const meta = p.repo ? stats.projects?.[p.repo] : null;
    const href = p.url || (p.repo ? `https://github.com/${p.repo}` : profile.website);
    const hasLive = Boolean(p.url);
    return {
      key: `project-${slug(p.name)}`,
      group: "projects",
      slot: "50%",
      w,
      href,
      alt: `${p.name}: ${p.description}`,
      draw(theme) {
        const innerW = w - GUTTER * 2;
        const innerH = h - GUTTER * 2;
        const accent = GROUP.projects[theme.name];

        const badgeLabel = hasLive ? "LIVE DEMO ->" : "GITHUB ->";
        const badgeBg = hasLive ? (theme.name === "dark" ? "#1E2A14" : "#EEF0FF") : theme.pillBg;
        const badgeFg = hasLive ? accent : theme.muted;
        const badge = pill(24, 20, 22, badgeLabel, {
          bg: badgeBg,
          fg: badgeFg,
          fontSize: 10,
          padX: 10,
          dot: hasLive ? accent : null,
        });

        const starStr = meta?.stars > 0 ? `* ${meta.stars}` : meta?.language || "";
        const starW = starStr ? measureText(starStr, 10.5, "mono", 500) : 0;

        const title = truncate(p.name, innerW - 48, 17, "display", 800);
        const descLines = wrapText(p.description, innerW - 48, 12.5, 2, "sans", 400);
        const chips = stackChips(24, innerH - 42, (p.stack || []).slice(0, 4), {
          bg: theme.pillBg,
          fg: theme.muted,
          stroke: theme.stroke,
          maxWidth: innerW - 48,
        });

        const body = [
          `<g class="fi" style="--d:${(0.04 + idx * 0.04).toFixed(2)}s">`,
          badge.svg,
          starStr
            ? `<text x="${innerW - 24 - starW}" y="35" font-family="${FF.mono}" font-size="10.5" font-weight="500" fill="${theme.faint}">${esc(starStr)}</text>`
            : "",
          `<text x="24" y="68" font-family="${FF.display}" font-size="17" font-weight="800" fill="${theme.text}">${esc(title)}</text>`,
          ...descLines.map(
            (ln, i) =>
              `<text x="24" y="${90 + i * 18}" font-family="${FF.sans}" font-size="12.5" font-weight="400" fill="${theme.muted}">${esc(ln)}</text>`
          ),
          chips,
          `</g>`,
        ].join("");

        return { w, h, body, bg: theme.surface, stroke: theme.stroke, r: R.card, title: p.name };
      },
    };
  });

  return [header, ...cards];
}
