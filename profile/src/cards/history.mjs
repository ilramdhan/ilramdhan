import { text, label, anim, rollNumber, drawAttrs, shapes, deco, fmt, id } from "../render/svg.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./wakatime.mjs";

const C = LOUD.history;

export function tiles({ stats, profile }) {
  const yr = (stats.yearly || []).filter((y) => y.count >= 0);
  if (yr.length < 2) return [];
  return [{ key: "history", slot: "half", group: "time", href: `https://github.com/${profile.handle}`, alt: `Contributions per year since ${yr[0].year}`, draw: () => draw(yr) }];
}

function draw(yr) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  const best = yr.reduce((a, b) => (b.count > a.count ? b : a));
  const first = yr.find((y) => y.count >= 50); // tiny first years make silly multipliers
  const growth = first && first !== best ? Math.round(best.count / first.count) : null;
  let b = anim(label(P, P + 14, `Contributions per year · since ${yr[0].year}`, { fill: C.sub }), "rise");
  b += anim(rollNumber(P - 5, P + 30 + 96, String(best.year), { size: 120, fill: C.fg, delay: 0.25 }), "rise");
  b += anim(text(P, P + 30 + 96 + 32, `was the big one: ${fmt(best.count)}`, { f: "display", size: 26, fill: C.fg }), "rise");
  if (growth && growth > 1) b += anim(text(P, P + 30 + 96 + 56, `${growth}x more than ${first.year}`, { f: "mono", size: 12, fill: C.sub }), "rise");

  // area chart: line draws, area fades in after, points pop
  const top = P + 30 + 96 + 96, cx0 = P, cw = w - P * 2, ch = h - top - R.pad - 34;
  const max = Math.max(...yr.map((y) => y.count), 1);
  const pts = yr.map((y, i) => [cx0 + (i / (yr.length - 1)) * cw, top + ch - (y.count / max) * ch]);
  // smooth with a monotone-ish cardinal curve
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
    d += `C${mx.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const gid = id("ar");
  b += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink}" stop-opacity=".35"/><stop offset="1" stop-color="${PAL.ink}" stop-opacity="0"/></linearGradient>`;
  b += `<g class="fade" style="animation-delay:1.1s"><path d="${d}L${(cx0 + cw).toFixed(1)} ${top + ch}L${cx0} ${top + ch}Z" fill="url(#${gid})"/></g>`;
  b += `<path d="${d}" fill="none" stroke="${PAL.ink}" stroke-width="3.5" stroke-linecap="round"${drawAttrs(0.45)}/>`;
  b += `<line x1="${cx0}" y1="${top + ch}" x2="${cx0 + cw}" y2="${top + ch}" stroke="${PAL.ink}" stroke-opacity=".2"/>`;
  pts.forEach(([x, y], i) => {
    const isBest = yr[i] === best;
    b += `<g class="pop" style="animation-delay:${(0.5 + (i / (pts.length - 1)) * 0.9).toFixed(2)}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isBest ? 7 : 4.5}" fill="${isBest ? PAL.blue : PAL.ink}" stroke="${C.bg}" stroke-width="2"/></g>`;
    b += text(x, top + ch + 22, `’${String(yr[i].year).slice(2)}`, { f: "mono", size: 10.5, fill: isBest ? C.fg : C.sub, anchor: i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle" });
  });

  const decor =
    deco(shapes.blob(w - 40, 60, 120, PAL.orange, 0.7), "fade", 0) +
    deco(shapes.sparkle(w - 52, 58, 28, PAL.blue), "spin", 0.3, true) +
    deco(shapes.sparkle(w - 92, 236, 12, PAL.ink), "spin", 0.45) +
    deco(shapes.dots(w - 150, 30, 4, 3, 14, PAL.ink, 2, 0.25), "fade", 0.3) +
    shapes.grain(w, h, 0.07);
  return { w, h, body: b, decor, bg: C.bg, title: `Contributions per year since ${yr[0].year}, best year ${best.year} with ${fmt(best.count)}` };
}
