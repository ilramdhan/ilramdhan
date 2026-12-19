// Design tokens: "Apple Music Replay x Wrapped" — loud saturated hero cards alternating with calm neutral ones.

// Radius tokens. Corners are concentric: an inner radius is always outer radius − inset,
// so nested curves share one centre (Apple's rule). All corners are drawn as continuous-curvature
// squircles by sq() in svg.mjs; pills use height/2.
//   card 36 ─(pad 20)→ tile 16 ─(inset 10)→ chip 6 ; pill = h/2 ; heatmap cell 2 (too small for a squircle)
export const R = { card: 36, pad: 20, tile: 16, inset: 10, chip: 6, cell: 2 };
R.tile = R.card - R.pad;
R.chip = R.tile - R.inset;

// Transparent outer padding baked into every SVG: two adjacent images => 2 * GUTTER visual gap.
// Vertically, GitHub adds the line box's descender below each inline image row, so the top/bottom
// gutter is smaller to make stacked gaps match side-by-side ones (tuned against the README mock).
export const GUTTER = 8;
export const GUTTER_Y = 8;
// README widths: each SVG is laid out on a 900-unit row (incl. gutters), so 1/2 = 450, 1/3 = 300, 1/4 = 225.
export const ROW = 900;

// Brand palette (same in both themes: saturated cards stay vivid, like Wrapped).
export const PAL = {
  ink: "#121212",
  paper: "#F4F1EA",
  blue: "#4100F5",
  lime: "#CDF564",
  pink: "#F573A0",
  orange: "#FF6B3D",
  violet: "#6D3BFF",
  lavender: "#C9B8FF",
  teal: "#2DD4BF",
};

// Per-card signature colours. fg = main text, sub = secondary text (≥4.5:1 on bg), accent = shapes/highlights.
export const LOUD = {
  hero: { bg: PAL.ink, fg: PAL.paper, sub: "#C9C6BF", accent: PAL.lime },
  stats: { bg: PAL.blue, fg: PAL.paper, sub: "#DCD6FF", accent: PAL.lime },
  activity: { bg: PAL.lime, fg: PAL.ink, sub: "#2E3A12", accent: PAL.blue },
  languages: { bg: PAL.violet, fg: PAL.paper, sub: "#F1ECFF", accent: PAL.lime },
  wakatime: { bg: PAL.orange, fg: PAL.ink, sub: "#3A1408", accent: PAL.paper },
  history: { bg: PAL.pink, fg: PAL.ink, sub: "#3D0F21", accent: PAL.blue },
  oss: { bg: PAL.teal, fg: PAL.ink, sub: "#0B3A33", accent: PAL.blue },
  footer: { bg: PAL.ink, fg: PAL.paper, sub: "#C9C6BF", accent: PAL.lime },
};

// Neutral (calm) surfaces per GitHub theme.
export const THEMES = {
  light: {
    name: "light",
    surface: "#F5F4F0",
    stroke: "#E6E3DC",
    tile: "#FFFFFF",
    text: PAL.ink,
    muted: "#55534E",
    faint: "#8A877F",
    track: "#E6E3DC",
  },
  dark: {
    name: "dark",
    surface: "#161616",
    stroke: "#2A2A2A",
    tile: "#1F1F1F",
    text: PAL.paper,
    muted: "#A8A59E",
    faint: "#77746E",
    track: "#2E2E2E",
  },
};

// Calm cards each get ONE accent from their group's colour. Some accents are too light for text
// on a light surface, so `ink` gives a readable text tone and `shape` the decorative one.
export const GROUP = {
  experience: { shape: PAL.blue, light: PAL.blue, dark: PAL.lime },
  education: { shape: PAL.lavender, light: PAL.violet, dark: PAL.lavender },
  stack: { shape: PAL.orange, light: "#C2410C", dark: PAL.orange },
  projects: { shape: PAL.lime, light: PAL.blue, dark: PAL.lime },
  shipped: { shape: PAL.teal, light: "#0F766E", dark: PAL.teal },
  writing: { shape: PAL.pink, light: "#BE185D", dark: PAL.pink },
  connect: { shape: PAL.blue, light: PAL.blue, dark: PAL.lime },
  now: { shape: PAL.lime, light: PAL.blue, dark: PAL.lime },
  more: { shape: PAL.violet, light: PAL.violet, dark: PAL.lavender },
};
export const accentText = (group, t) => GROUP[group][t.name];

// Rotating colours for per-item tiles (projects etc.) and chart series on loud cards.
export const CYCLE = [PAL.lime, PAL.blue, PAL.pink, PAL.orange, PAL.violet, PAL.teal];
