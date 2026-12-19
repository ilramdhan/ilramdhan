import { text, label, anim, sq, rollNumber, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { width, truncate } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.wakatime;

export function tiles({ stats, profile }) {
  if (!stats.wakatime) return [];
  return [{ key: "wakatime", slot: "half", group: "time", href: profile.wakatime.url, alt: `${fmt(stats.wakatime.hours)} hours of coding tracked on WakaTime`, draw: () => draw(stats.wakatime) }];
}

export const ROW_H = 420;

function draw(wk) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  let b = anim(label(P, P + 14, `WakaTime · ${wk.since || "all time"}`, { fill: C.sub }), "rise");
  const n = fmt(wk.hours);
  b += anim(rollNumber(P - 5, P + 30 + 96, n, { size: 120, fill: C.fg, delay: 0.25 }), "rise");
  b += anim(text(P, P + 30 + 96 + 32, "hours in the editor", { f: "display", size: 26, fill: C.fg }), "rise");
  if (wk.dailyAvg) b += anim(text(P, P + 30 + 96 + 56, `${wk.dailyAvg} a day on average`, { f: "mono", size: 12, fill: C.sub }), "rise");

  // three columns of horizontal bars: languages, editors, OS (3 rows each)
  const groups = [["Languages", wk.languages], ["Editors", wk.editors], ["OS", wk.os]];
  const top = P + 30 + 96 + 86;
  const iw = w - R.pad * 2, ih = h - R.pad - top;
  let c = sq(0, 0, iw, ih, { fill: PAL.ink, opacity: 0.1 });
  const pad = 16, gap = 14, colW = (iw - pad * 2 - gap * 2) / 3;
  groups.forEach(([name, rows], gi) => {
    const x0 = pad + gi * (colW + gap);
    let yy = 28;
    c += label(x0, yy, name, { fill: C.sub, size: 9.5 });
    yy += 10;
    rows.slice(0, 3).forEach((r, i) => {
      c += text(x0, yy + 16, truncate(r.name, "semibold", 12, colW - 34), { f: "semibold", size: 12, fill: C.fg });
      c += text(x0 + colW, yy + 16, `${r.pct}%`, { f: "mono", size: 10, fill: C.sub, anchor: "end" });
      c += sq(x0, yy + 23, colW, 6, { r: "pill", fill: PAL.ink, opacity: 0.12 });
      c += delayed(sq(x0, yy + 23, Math.max(6, (colW * r.pct) / 100), 6, { r: "pill", fill: PAL.ink }), "sweep", 0.6 + gi * 0.15 + i * 0.06);
      yy += 42;
    });
  });
  b += anim(c, "rise", R.pad, top);

  const decor =
    deco(shapes.blob(w - 50, 80, 110, PAL.pink, 0.75), "fade", 0) +
    deco(shapes.wedge(w, 0, 120, PAL.paper, 90, 180), "drift", 0.2) +
    deco(shapes.rings(w - 60, 150, 26, PAL.ink, 3, 12, 1.5, 0.25), "spin", 0.4, true) +
    shapes.grain(w, h, 0.07);
  return { w, h, body: b, decor, bg: C.bg, title: `${n} hours of coding tracked on WakaTime` };
}
