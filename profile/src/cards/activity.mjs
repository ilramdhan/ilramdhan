import { text, label, anim, sq, rollNumber, cell, delayed, shapes, deco, ring, fmt } from "../render/svg.mjs";
import { width, wrap } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./stats.mjs";

const C = LOUD.activity;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function tiles({ stats, profile }) {
  return [{ key: "activity", slot: "half", group: "stats", href: `https://github.com/${profile.handle}`, alt: `${stats.activity.longestStreak}-day longest streak, ${stats.persona.label}`, draw: () => draw(stats) }];
}

function draw(stats) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  const act = stats.activity;
  let b = anim(label(P, P + 14, "Streak · last 12 months", { fill: C.sub }), "rise");

  // giant streak number + ring showing streak vs a 60-day goal-ish scale (active days / 365)
  const n = String(act.longestStreak);
  const size = 150;
  b += anim(rollNumber(P - 6, P + 30 + size * 0.78, n, { size, fill: C.fg, delay: 0.25 }), "rise");
  const nw = width(n, "display", size);
  b += anim(text(P + nw + 6, P + 30 + size * 0.42, "days", { f: "display", size: 30, fill: C.fg }), "rise");
  b += anim(text(P + nw + 6, P + 30 + size * 0.42 + 24, "in a row.", { f: "displaySemi", size: 20, fill: C.sub }), "rise");

  const ringR = 46, rcx = w - P - ringR - 4, rcy = P + 92;
  b += anim(
    ring(rcx, rcy, ringR, act.activeDays / 365, { color: C.fg, track: "#A9C94E", sw: 10, delay: 0.45 }) +
      text(rcx, rcy + 7, `${Math.round((act.activeDays / 365) * 100)}%`, { f: "display", size: 22, fill: C.fg, anchor: "middle" }) +
      label(rcx, rcy + ringR + 26, "days active", { fill: C.sub, size: 9.5, anchor: "middle" }),
    "pop"
  );

  // persona sticker
  let y = P + 30 + size * 0.78 + 30;
  const pw = width(stats.persona.label, "display", 26) + 36;
  b += anim(
    sq(0, 0, pw, 48, { r: "pill", fill: PAL.ink }) + text(18, 33, stats.persona.label, { f: "display", size: 26, fill: C.bg }),
    "spin", P, y
  );
  b += anim(label(P + pw + 14, y + 16, "coding personality", { fill: C.sub, size: 9.5 }), "fade");
  wrap(stats.persona.why, "semibold", 12, w - P - (P + pw + 14), 2).forEach((l, i) =>
    (b += anim(text(P + pw + 14, y + 36 + i * 15, l, { f: "semibold", size: 12, fill: C.fg }), "fade")));
  y += 48 + 28;

  // heatmap, diagonal cascade (delay grows with col + row)
  const days = stats.recent.days;
  const offset = days[0]?.weekday ?? 0;
  const cols = Math.ceil((days.length + offset) / 7);
  const hw = w - P * 2, gap = 2, cs = (hw - (cols - 1) * gap) / cols;
  const max = Math.max(...days.map((d) => d.contributionCount), 1);
  let cells = "";
  days.forEach((d, i) => {
    const idx = i + offset, col = Math.floor(idx / 7), row = idx % 7, v = d.contributionCount;
    const op = v ? 0.3 + 0.7 * Math.min(1, Math.sqrt(v / max)) : 0.1;
    cells += delayed(cell(col * (cs + gap), row * (cs + gap), cs, PAL.ink, op), "pop", 0.5 + (col + row) * 0.012);
  });
  b += `<g transform="translate(${P} ${y})">${cells}</g>`;
  y += 7 * (cs + gap) + 22;

  // weekday rhythm mini bars
  const best = act.weekday.indexOf(Math.max(...act.weekday));
  const mx = Math.max(...act.weekday, 1), bw = (hw - 6 * 8) / 7, bh = h - R.pad - 22 - y;
  for (let i = 0; i < 7; i++) {
    const hh = Math.max(4, (act.weekday[i] / mx) * bh);
    b += delayed(sq(P + i * (bw + 8), y + bh - hh, bw, hh, { r: Math.min(R.chip, bw / 2), fill: PAL.ink, opacity: i === best ? 1 : 0.22 }), "grow", 0.9 + i * 0.05);
    b += text(P + i * (bw + 8) + bw / 2, y + bh + 16, DAYS[i], { f: "mono", size: 9.5, fill: i === best ? C.fg : C.sub, anchor: "middle" });
  }

  const decor =
    deco(shapes.blob(w - 30, h - 60, 110, "#FFFFFF", 0.55), "fade", 0) +
    deco(shapes.squiggle(w - 170, 28, 150, 7, PAL.ink, 5, 3, 0.16), "fade", 0.3) +
    shapes.grain(w, h, 0.06);

  return { w, h, body: b, decor, bg: C.bg, title: `${act.longestStreak}-day longest streak. ${stats.persona.label}.` };
}
