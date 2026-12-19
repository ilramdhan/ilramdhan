import { text, label, anim, sq, delayed, shapes, deco, id } from "../render/svg.mjs";
import { width, fit } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.languages;
const SER = [PAL.lime, PAL.pink, PAL.orange, PAL.teal, PAL.paper, PAL.lavender];

export function tiles({ stats, profile }) {
  const langs = stats.languages.filter((l) => l.pct > 0).slice(0, 6);
  if (!langs.length) return [];
  return [{ key: "languages", slot: "full", href: `https://github.com/${profile.handle}?tab=repositories`, alt: `Top language: ${langs[0].name}`, draw: () => draw(langs) }];
}

function draw(langs) {
  const w = W.full, h = 250, P = R.pad + 12;
  let b = anim(label(P, P + 14, "Top language · weighted by commits · 12 months", { fill: C.accent }), "rise");
  const top = langs[0];
  const size = fit(top.name, "display", 96, 470);
  b += anim(text(P - 4, P + 28 + size * 0.78, top.name, { f: "display", size, fill: C.fg }), "rise");
  const tw = width(top.name, "display", size);
  b += anim(text(P + tw + 10, P + 28 + size * 0.78, `${top.pct}%`, { f: "display", size: 40, fill: C.accent }), "pop");

  // stacked bar: segments sweep in one after another
  const by = h - 92, bw = w - P * 2, bh = 22;
  const cid = id("lb");
  let x = 0, segs = "";
  langs.forEach((l, i) => {
    const sw = (l.pct / 100) * bw;
    segs += delayed(`<rect x="${x.toFixed(1)}" y="0" width="${Math.max(sw - 3, 0).toFixed(1)}" height="${bh}" fill="${SER[i]}"/>`, "sweep", 0.45 + i * 0.12);
    x += sw;
  });
  b += `<clipPath id="${cid}"><path d="${sq(0, 0, bw, bh, { r: "pill" }).match(/d="([^"]+)"/)[1]}"/></clipPath>` +
    `<g transform="translate(${P} ${by})">${sq(0, 0, bw, bh, { r: "pill", fill: PAL.paper, opacity: 0.12 })}<g clip-path="url(#${cid})">${segs}</g></g>`;

  let lx = P;
  langs.forEach((l, i) => {
    const nw = width(l.name, "semibold", 14);
    let c = sq(0, -12, 12, 12, { r: 4, fill: SER[i] });
    c += text(20, 0, l.name, { f: "semibold", size: 14, fill: C.fg });
    c += text(20 + nw + 6, 0, `${l.pct}%`, { f: "mono", size: 11.5, fill: C.sub });
    b += anim(c, "rise", lx, by + bh + 34);
    lx += 20 + nw + 6 + width(`${l.pct}%`, "mono", 11.5) + 30;
  });

  const decor =
    deco(shapes.blob(w - 120, 40, 170, PAL.blue, 0.8), "fade", 0) +
    deco(shapes.circle(w - 90, 20, 84, PAL.pink), "pop", 0.2, true) +
    deco(shapes.capsule(w - 215, 100, 130, 40, -24, PAL.lime), "spin", 0.35) +
    deco(shapes.burst(w - 60, 118, 22, PAL.paper, 6, 5), "spin", 0.5, true) +
    deco(shapes.dots(w - 340, 30, 6, 3, 14, PAL.paper, 2, 0.4), "fade", 0.4) +
    shapes.grain(w, h, 0.07);
  return { w, h, body: b, decor, bg: C.bg, title: `Top languages: ${langs.map((l) => l.name).join(", ")}` };
}
