// SVG primitives, Apple-style squircles, motion helpers and seeded abstract shapes.
// Deterministic output, no external resources, everything respects prefers-reduced-motion.
import { FAMILY, TRACK, fontFaces, width } from "./fonts.mjs";
import { R, GUTTER, GUTTER_Y } from "./theme.mjs";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const fmt = (n) => Number(n).toLocaleString("en-US");
const n2 = (v) => +v.toFixed(2);

// ---------- per-card state (ids + stagger), reset by svgCard
let delayStep = 0, uid = 0;
export function resetAnim() { delayStep = 0; uid = 0; }
export const id = (p) => `${p}${++uid}`;

// ---------- text
export function text(x, y, str, { f = "regular", size = 14, fill, anchor = "start", opacity = 1, cls = "", extra = "" } = {}) {
  const ls = (TRACK[f] * size).toFixed(2);
  return `<text x="${n2(x)}" y="${n2(y)}" font-family="${FAMILY[f]}" font-size="${size}" letter-spacing="${ls}" fill="${fill}"${
    anchor !== "start" ? ` text-anchor="${anchor}"` : ""
  }${opacity !== 1 ? ` fill-opacity="${opacity}"` : ""}${cls ? ` class="${cls}"` : ""}${extra}>${esc(str)}</text>`;
}
// Tiny mono uppercase eyebrow.
export const label = (x, y, str, o = {}) => text(x, y, String(str).toUpperCase(), { f: "mono", size: 11, ...o });

// ---------- Apple continuous-corner rectangle ("squircle").
// Each corner is a quarter superellipse (n≈4) drawn with one cubic: it starts 1.25·r from the corner
// (longer ramp than a circular arc) and its control points sit 0.09·a from the corner, so curvature
// eases in from zero instead of jumping. r ≥ h/2 (or w/2) means a capsule: true semicircle ends.
export function sqPath(x, y, w, h, r) {
  if (r >= Math.min(w, h) / 2 - 0.01) {
    const c = Math.min(w, h) / 2;
    return w >= h
      ? `M${n2(x + c)} ${n2(y)}H${n2(x + w - c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x + w - c)} ${n2(y + h)}H${n2(x + c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x + c)} ${n2(y)}Z`
      : `M${n2(x)} ${n2(y + c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x + w)} ${n2(y + c)}V${n2(y + h - c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x)} ${n2(y + h - c)}Z`;
  }
  const a = Math.min(r * 1.25, w / 2, h / 2), k = a * 0.09;
  const X = x + w, Y = y + h;
  return `M${n2(x + a)} ${n2(y)}H${n2(X - a)}C${n2(X - k)} ${n2(y)} ${n2(X)} ${n2(y + k)} ${n2(X)} ${n2(y + a)}` +
    `V${n2(Y - a)}C${n2(X)} ${n2(Y - k)} ${n2(X - k)} ${n2(Y)} ${n2(X - a)} ${n2(Y)}` +
    `H${n2(x + a)}C${n2(x + k)} ${n2(Y)} ${n2(x)} ${n2(Y - k)} ${n2(x)} ${n2(Y - a)}` +
    `V${n2(y + a)}C${n2(x)} ${n2(y + k)} ${n2(x + k)} ${n2(y)} ${n2(x + a)} ${n2(y)}Z`;
}
// The one shape helper every card uses. r defaults to the tile token; pass "pill" for h/2.
export function sq(x, y, w, h, { r = R.tile, fill = "none", stroke, sw = 1, opacity, cls, extra = "" } = {}) {
  const rr = r === "pill" ? h / 2 : r;
  return `<path d="${sqPath(x, y, w, h, rr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ""}${
    opacity != null ? ` fill-opacity="${opacity}"` : ""}${cls ? ` class="${cls}"` : ""}${extra}/>`;
}
// Tiny heatmap cell: a squircle path per cell would cost ~50 KB, so cells use the R.cell token as plain rx.
export const cell = (x, y, s, fill, o) =>
  `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(s)}" height="${n2(s)}" rx="${R.cell}" fill="${fill}"${o != null && o !== 1 ? ` fill-opacity="${n2(o)}"` : ""}/>`;

// Neutral inner tile: concentric with the card (R.tile = R.card − R.pad).
export const tile = (x, y, w, h, t, o = {}) => sq(x, y, w, h, { fill: t.tile, stroke: t.stroke, ...o });

// Pill sized to its text. Returns {markup, w}.
export function pill(x, y, str, { fill, color, stroke, f = "mono", size = 10.5, h = 24, upper = true, padX = 11 }) {
  const s = upper ? String(str).toUpperCase() : String(str);
  const w = width(s, f, size) + padX * 2;
  return {
    w,
    markup: sq(x, y, w, h, { r: "pill", fill, stroke }) + text(x + padX, y + h / 2 + size * 0.36, s, { f, size, fill: color }),
  };
}

// ---------- motion
// Staggered entrance. Outer <g> positions, inner <g> animates (so transforms never fight).
export function anim(content, kind = "rise", tx = 0, ty = 0, extraDelay = 0) {
  const d = (delayStep++ * 0.06 + extraDelay).toFixed(2);
  const inner = `<g class="${kind}" style="animation-delay:${d}s">${content}</g>`;
  return tx || ty ? `<g transform="translate(${n2(tx)} ${n2(ty)})">${inner}</g>` : inner;
}
// Explicit delay, no stagger increment (bars, cells).
export const delayed = (content, kind, delay) =>
  `<g class="${kind}" style="animation-delay:${delay.toFixed(2)}s">${content}</g>`;
export const now = () => delayStep * 0.06;

// Odometer digit-roll: each digit is a 0-9 strip clipped to one glyph box, rolled to its final value.
// Static (reduced-motion / no animation) state shows the final number: the strip is pre-shifted with a
// transform attribute and the CSS animation only supplies the "from" offset via --from.
export function rollNumber(x, y, str, { f = "display", size, fill, anchor = "start", delay = 0.2, stagger = 0.07, opacity } = {}) {
  const s = String(str);
  const total = width(s, f, size);
  let cx = anchor === "end" ? x - total : anchor === "middle" ? x - total / 2 : x;
  const L = size * 1.15; // strip line pitch, larger than the clip so neighbours never peek in
  const cid = id("dr");
  const top = y - size * 0.86, hgt = size * 1.06;
  let out = `<clipPath id="${cid}"><rect x="${n2(cx - size * 0.1)}" y="${n2(top)}" width="${n2(total + size * 0.2)}" height="${n2(hgt)}"/></clipPath><g clip-path="url(#${cid})">`;
  let di = 0;
  const digits = [...s].filter((c) => /\d/.test(c)).length;
  const ls = TRACK[f] * size;
  for (const ch of s) {
    const cw = width(ch, f, size) + ls;
    if (/\d/.test(ch)) {
      const d = Number(ch);
      let strip = "";
      for (let k = 0; k <= 9; k++) strip += text(cx + cw / 2 - ls / 2, y + (k - d) * L, k, { f, size, fill, anchor: "middle", opacity: opacity ?? 1 });
      // later digits travel further → classic odometer feel; rightmost lands last
      const dl = delay + di * stagger;
      out += `<g class="roll" style="--from:${n2(d * L)}px;animation-delay:${dl.toFixed(2)}s">${strip}</g>`;
      di++;
    } else {
      out += text(cx, y, ch, { f, size, fill, opacity: opacity ?? 1 });
    }
    cx += cw;
  }
  return out + "</g>";
}

// Path / circle drawn on with stroke-dashoffset (pathLength normalises the dash to 0..1).
export const drawAttrs = (delay) => ` pathLength="1" stroke-dasharray="1" class="draw" style="animation-delay:${delay.toFixed(2)}s"`;

// Progress ring that draws to `pct` (0..1). Starts at 12 o'clock.
export function ring(cx, cy, r, pct, { color, track, sw = 10, delay = 0.3 } = {}) {
  const p = Math.max(0, Math.min(1, pct));
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"/>` +
    `<g transform="rotate(-90 ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" pathLength="1" stroke-dasharray="${n2(p)} 1" class="ring" style="--p:${n2(p)};animation-delay:${delay.toFixed(2)}s"/></g>`;
}

// ---------- seeded abstract shapes (deterministic per card name)
export function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const shapes = {
  // Soft blurred colour blob (feGaussianBlur works inside <img>).
  blob(cx, cy, r, color, opacity = 0.55) {
    const fid = id("bl");
    return `<filter id="${fid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n2(r * 0.45)}"/></filter>` +
      `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r)}" fill="${color}" fill-opacity="${opacity}" filter="url(#${fid})"/>`;
  },
  circle: (cx, cy, r, color, o = 1) => `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r)}" fill="${color}"${o !== 1 ? ` fill-opacity="${o}"` : ""}/>`,
  rings(cx, cy, r, color, n = 4, gap = 14, sw = 1.5, o = 0.35) {
    let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r + i * gap)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-opacity="${o}"/>`;
    return s;
  },
  // Quarter/half disc anchored at a corner point.
  wedge(cx, cy, r, color, from = 180, to = 270) {
    const p = (a) => [n2(cx + r * Math.cos((a * Math.PI) / 180)), n2(cy + r * Math.sin((a * Math.PI) / 180))];
    const [x1, y1] = p(from), [x2, y2] = p(to);
    return `<path d="M${n2(cx)} ${n2(cy)}L${x1} ${y1}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}Z" fill="${color}"/>`;
  },
  // Four-point sparkle / asterisk burst.
  sparkle(cx, cy, r, color) {
    const k = r * 0.22;
    return `<path d="M${n2(cx)} ${n2(cy - r)}C${n2(cx + k)} ${n2(cy - k)} ${n2(cx + k)} ${n2(cy - k)} ${n2(cx + r)} ${n2(cy)}C${n2(cx + k)} ${n2(cy + k)} ${n2(cx + k)} ${n2(cy + k)} ${n2(cx)} ${n2(cy + r)}C${n2(cx - k)} ${n2(cy + k)} ${n2(cx - k)} ${n2(cy + k)} ${n2(cx - r)} ${n2(cy)}C${n2(cx - k)} ${n2(cy - k)} ${n2(cx - k)} ${n2(cy - k)} ${n2(cx)} ${n2(cy - r)}Z" fill="${color}"/>`;
  },
  burst(cx, cy, r, color, spokes = 8, sw = 6) {
    let d = "";
    for (let i = 0; i < spokes; i++) {
      const a = (i * Math.PI) / spokes;
      d += `M${n2(cx - r * Math.cos(a))} ${n2(cy - r * Math.sin(a))}L${n2(cx + r * Math.cos(a))} ${n2(cy + r * Math.sin(a))}`;
    }
    return `<path d="${d}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
  },
  squiggle(x, y, w, amp, color, waves = 5, sw = 5, o = 1) {
    const step = w / (waves * 2);
    let d = `M${n2(x)} ${n2(y)}`;
    for (let i = 0; i < waves * 2; i++) d += `q${n2(step / 2)} ${n2(i % 2 ? amp : -amp)} ${n2(step)} 0`;
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${o !== 1 ? ` stroke-opacity="${o}"` : ""}/>`;
  },
  dots(x, y, cols, rows, gap, color, r = 2, o = 0.5) {
    let d = "";
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) d += `M${n2(x + i * gap)} ${n2(y + j * gap)}h0`;
    return `<path d="${d}" stroke="${color}" stroke-width="${r * 2}" stroke-linecap="round" stroke-opacity="${o}"/>`;
  },
  // Rotated capsule ("pill" sticker).
  capsule(cx, cy, w, h, angle, color) {
    return `<g transform="rotate(${angle} ${n2(cx)} ${n2(cy)})">${sq(cx - w / 2, cy - h / 2, w, h, { r: "pill", fill: color })}</g>`;
  },
  // Rotated squircle sticker.
  block(cx, cy, s, angle, color, r = R.tile) {
    return `<g transform="rotate(${angle} ${n2(cx)} ${n2(cy)})">${sq(cx - s / 2, cy - s / 2, s, s, { r, fill: color })}</g>`;
  },
  // Film grain. Kept very faint; one filter per card.
  grain(w, h, o = 0.07, seed = 3) {
    const fid = id("gr");
    return `<filter id="${fid}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.2 -0.25"/></filter>` +
      `<rect width="${w}" height="${h}" filter="url(#${fid})" opacity="${o}"/>`;
  },
};

// Wrap a decorative shape with an entrance and (optionally) a gentle infinite float.
export const deco = (content, kind = "pop", delay = 0, float = false) =>
  `<g class="${kind}" style="animation-delay:${delay.toFixed(2)}s">${float ? `<g class="float" style="animation-delay:${(delay + 1).toFixed(2)}s">${content}</g>` : content}</g>`;

const KEYFRAMES = `
.rise{animation:rise .7s cubic-bezier(.2,.8,.2,1) both}
.fade{animation:fade .8s ease-out both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .7s cubic-bezier(.3,1.35,.5,1) both}
.spin{transform-box:fill-box;transform-origin:center;animation:spin .9s cubic-bezier(.2,.8,.2,1) both}
.drift{animation:drift .9s cubic-bezier(.2,.8,.2,1) both}
.grow{transform-box:fill-box;transform-origin:bottom;animation:grow .75s cubic-bezier(.2,.8,.2,1) both}
.sweep{transform-box:fill-box;transform-origin:left;animation:sweep .9s cubic-bezier(.2,.8,.2,1) both}
.roll{animation:roll .9s cubic-bezier(.16,1,.3,1) both}
.draw{animation:draw .9s cubic-bezier(.45,0,.2,1) both}
.ring{animation:ring .9s cubic-bezier(.2,.8,.2,1) both}
.float{animation:float 7s ease-in-out infinite alternate}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-out infinite}
.shine{animation:shine 1.1s cubic-bezier(.4,0,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes spin{from{opacity:0;transform:rotate(-40deg) scale(.6)}to{opacity:1;transform:none}}
@keyframes drift{from{opacity:0;transform:translate(24px,-16px)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleY(0)}to{transform:none}}
@keyframes sweep{from{transform:scaleX(0)}to{transform:none}}
@keyframes roll{from{transform:translateY(var(--from))}to{transform:none}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes ring{from{stroke-dashoffset:var(--p)}to{stroke-dashoffset:0}}
@keyframes float{from{transform:translate(0,0)}to{transform:translate(6px,-8px)}}
@keyframes pulse{0%{opacity:.6;transform:scale(1)}70%,100%{opacity:0;transform:scale(2.6)}}
@keyframes shine{from{transform:translateX(0)}to{transform:translateX(var(--to))}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// Assemble a full card. `bg` is the card fill (neutral or signature colour).
// The card is inset by GUTTER on every side (transparent), so tiles placed side by side or stacked
// in the README get an even 2·GUTTER gap without any HTML spacing.
export async function svgCard(w, h, body, title, { bg, stroke, decor = "", r = R.card }) {
  const G = GUTTER, GY = GUTTER_Y, W = w + G * 2, H = h + GY * 2;
  const fams = [...new Set([...(body + title).matchAll(/font-family="([^"]+)"/g)].map((m) => m[1]))];
  const textContent = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join("")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const faces = await fontFaces(textContent, fams);
  const card = sqPath(0, 0, w, h, r);
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${faces}${KEYFRAMES}</style>
<defs><clipPath id="card"><path d="${card}"/></clipPath></defs>
<g transform="translate(${G} ${GY})">
<path d="${card}" fill="${bg}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ""}/>
<g clip-path="url(#card)">${decor}</g>
${body}
</g>
</svg>`;
  resetAnim();
  return out;
}
