// Design tokens: AI / Terminal Accent Bento System.
// Concentric squircle radii: card 36 -> tile 16 -> chip 6.

export const R = {
  card: 36,
  pad: 20,
  tile: 16,
  inset: 10,
  chip: 6,
  cell: 2,
};

export const GUTTER = 8;
export const ROW = 900;

// Brand palette (AI / Terminal Accent: Ink, Neon Lime, Electric Cyan, Indigo, Amber)
export const PAL = {
  ink: "#0E1012",
  paper: "#F4F5F2",
  lime: "#C8F558",
  cyan: "#2CE6D2",
  indigo: "#4F46E5",
  amber: "#FFB547",
  slate: "#1C2128",
  mint: "#86EFAC",
};

// Saturated (loud) cards stay vivid in both GitHub light & dark modes (contrast >= 4.5:1).
export const LOUD = {
  hero: { bg: PAL.ink, fg: PAL.paper, sub: "#B8BEB8", accent: PAL.lime, secondary: PAL.cyan },
  stats: { bg: PAL.indigo, fg: PAL.paper, sub: "#D8D6FF", accent: PAL.lime },
  activity: { bg: PAL.lime, fg: PAL.ink, sub: "#26330C", accent: PAL.indigo },
  languages: { bg: PAL.cyan, fg: PAL.ink, sub: "#0B3B36", accent: PAL.indigo },
  history: { bg: PAL.amber, fg: PAL.ink, sub: "#3D2605", accent: PAL.indigo },
  footer: { bg: PAL.ink, fg: PAL.paper, sub: "#B8BEB8", accent: PAL.lime },
};

// Accent color per neutral section group
export const GROUP = {
  now: { light: PAL.indigo, dark: PAL.lime },
  career: { light: PAL.indigo, dark: PAL.cyan },
  projects: { light: PAL.indigo, dark: PAL.lime },
  shipped: { light: "#0E7490", dark: PAL.cyan },
  stack: { light: "#B45309", dark: PAL.amber },
  socials: { light: PAL.indigo, dark: PAL.lime },
};

// Neutral surfaces tuned for GitHub Light & Dark modes
export const THEMES = {
  light: {
    name: "light",
    surface: "#F5F6F3",
    stroke: "#E2E5DF",
    tile: "#FFFFFF",
    text: "#111315",
    muted: "#50565E",
    faint: "#7E8690",
    track: "#E5E8E2",
    pillBg: "#ECEFE9",
  },
  dark: {
    name: "dark",
    surface: "#14171A",
    stroke: "#262C33",
    tile: "#1C2026",
    text: "#F0F3F0",
    muted: "#9BA3AE",
    faint: "#6C7480",
    track: "#262C33",
    pillBg: "#22272E",
  },
};

// Language badge colors
export const LANG_COLORS = {
  Python: "#3572A5",
  "Jupyter Notebook": "#DA5B0B",
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  Java: "#B07219",
  C: "#555555",
  "C++": "#F34B7D",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Shell: "#89E051",
  Dockerfile: "#384D54",
  Go: "#00ADD8",
  Rust: "#DEA584",
  default: "#6366F1",
};
