import { text, label, anim, sq, rollNumber, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.stats;
export const ROW_H = 540; // shared with activity so the pair lines up

export function tiles({ stats, profile }) {
  return [{ key: "stats", slot: "half", group: "stats", href: `https://github.com/${profile.handle}`, alt: `GitHub stats: ${fmt(stats.allTime.contributions)} contributions all time`, draw: () => draw(stats) }];
}

function draw(stats) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  const a = stats.allTime, r = stats.recent;
  const since = stats.createdAt.slice(0, 4);
  let b = anim(label(P, P + 14, `GitHub · since ${since}`, { fill: C.accent }), "rise");

  // giant number, tiny caption
  const n = fmt(a.contributions);
  const size = fit(n, "display", 112, w - P * 2);
  b += anim(rollNumber(P - 4, P + 28 + size * 0.8, n, { size, fill: C.fg, delay: 0.25 }), "rise");
  let y = P + 28 + size * 0.8 + 30;
  b += anim(text(P, y, "contributions, all time", { f: "displaySemi", size: 22, fill: C.fg }), "rise");
  y += 24;
  b += anim(text(P, y, `+${fmt(r.contributions)} in the last 12 months`, { f: "mono", size: 12, fill: C.sub }), "rise");

  // monthly contributions, last 12 months: bars grow in sequence
  const months = stats.activity.monthly.slice(-12);
  const mMax = Math.max(...months.map(([, v]) => v), 1);
  const cy0 = y + 22, chH = h - R.pad - 92 * 2 - 10 - 26 - cy0 - 18;
  const bw = (w - P * 2 - 11 * 6) / 12;
  months.forEach(([m, v], i) => {
    const bh = Math.max(4, (v / mMax) * chH);
    const isMax = v === mMax;
    b += delayed(sq(P + i * (bw + 6), cy0 + chH - bh, bw, bh, { r: Math.min(R.chip, bw / 2), fill: isMax ? PAL.lime : PAL.paper, opacity: isMax ? 1 : 0.28 }), "grow", 0.55 + i * 0.04);
    b += text(P + i * (bw + 6) + bw / 2, cy0 + chH + 15, "JFMAMJJASOND"[Number(m.slice(5, 7)) - 1], { f: "mono", size: 9, fill: isMax ? C.accent : C.sub, anchor: "middle" });
  });

  // 2x3 grid of translucent tiles (concentric: R.tile inside R.card with R.pad inset)
  const items = [
    ["Commits", a.commits], ["Pull requests", a.prs], ["Code reviews", a.reviews],
    ["Issues", a.issues], ["Stars earned", stats.repos.stars], ["Followers", stats.followers],
  ];
  const G = 10, cols = 3, tw = (w - R.pad * 2 - G * (cols - 1)) / cols, th = 92;
  const gy = h - R.pad - th * 2 - G;
  items.forEach(([lab, v], i) => {
    const cx = R.pad + (i % cols) * (tw + G), cy = gy + Math.floor(i / cols) * (th + G);
    let c = sq(0, 0, tw, th, { fill: PAL.paper, opacity: 0.12 });
    c += label(14, 26, lab, { fill: C.sub, size: 9.5 });
    c += rollNumber(13, 70, fmt(v), { size: fit(fmt(v), "display", 32, tw - 26), fill: C.fg, delay: 0.5 + i * 0.06 });
    b += anim(c, "rise", cx, cy);
  });

  const decor =
    deco(shapes.blob(w - 40, 60, 120, PAL.violet, 0.9), "fade", 0) +
    deco(shapes.rings(w - 30, 40, 40, PAL.paper, 5, 18, 1.3, 0.22), "spin", 0.15) +
    deco(shapes.sparkle(w - 70, 196, 20, PAL.lime), "spin", 0.5, true) +
    shapes.grain(w, h, 0.07);

  return { w, h, body: b, decor, bg: C.bg, title: `GitHub stats: ${n} contributions all time` };
}
