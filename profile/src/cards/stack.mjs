import { text, label, anim, delayed, shapes, deco } from "../render/svg.mjs";
import { GROUP, accentText, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const TITLES = { dev: "Build", infra: "Ship & run", tools: "Daily tools" };

// One tech-stack card: a row per group, icons inlined (sanitized skillicons) popping in with a stagger.
export function tiles({ profile, icons }) {
  const groups = Object.entries(profile.skillicons || {}).map(([k, v]) => [k, v.split(",").map((s) => s.trim()).filter((id) => icons[id])]);
  if (!groups.some(([, ids]) => ids.length)) return [];
  return [{ key: "stack", slot: "full", alt: "Tech stack: " + groups.flatMap(([, ids]) => ids).join(", "), draw: (t) => draw(groups, icons, t) }];
}

function draw(groups, icons, t) {
  const w = W.full, P = R.pad + 12, S = 40, G = 10, labelW = 130;
  const perRow = Math.floor((w - P * 2 - labelW + G) / (S + G));
  let y = P + 58, b = "", k = 0;
  const acc = accentText("stack", t);
  b += anim(text(P, P + 30, "Tech stack", { f: "display", size: 30, fill: t.text }), "rise");
  b += anim(text(w - P, P + 28, `${groups.reduce((a, [, ids]) => a + ids.length, 0)} tools, daily drivers`, { f: "mono", size: 11.5, fill: t.faint, anchor: "end" }), "fade");
  for (const [g, ids] of groups) {
    b += anim(label(P, y + 18, TITLES[g] || g, { fill: acc, size: 10.5 }), "rise");
    b += anim(text(P, y + 34, `${ids.length}`, { f: "display", size: 14, fill: t.faint }), "fade");
    ids.forEach((id, i) => {
      const x = P + labelW + (i % perRow) * (S + G), yy = y + Math.floor(i / perRow) * (S + G);
      // icons are 256x256 with their own rounded tile; scale into S
      b += `<g transform="translate(${x} ${yy}) scale(${S / 256})">${delayed(icons[id][t.name] || icons[id].light, "pop", 0.25 + k++ * 0.025)}</g>`;
    });
    y += Math.ceil(ids.length / perRow) * (S + G) + 14;
  }
  const h = y + P - 14 - 10;
  const decor = deco(shapes.circle(w - 20, h + 10, 90, GROUP.stack.shape, 0.9), "pop", 0.3) +
    deco(shapes.rings(w - 20, h + 10, 104, GROUP.stack.shape, 3, 14, 1.4, 0.45), "spin", 0.45);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: "Tech stack" };
}
