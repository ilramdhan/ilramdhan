import { text, label, anim, delayed, drawAttrs, shapes, deco } from "../render/svg.mjs";
import { truncate, width } from "../render/fonts.mjs";
import { GROUP, accentText, PAL, R } from "../render/theme.mjs";
import { W, fmtYM } from "./kit.mjs";

export const ROW_H = 500;
const MAX = 3;

export function tiles({ profile, stats }) {
  return [{ key: "experience", slot: "half", group: "career", href: profile.linkedin?.experience, alt: `Experience: ${profile.current.role} at ${profile.current.company}`, draw: (t) => draw(profile, t, stats.recent.days.at(-1)?.date) }];
}

const months = (ym) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7));

// asOf comes from the snapshot (last calendar day), never the clock, so output stays deterministic.
function draw(profile, t, asOf = "2026-01") {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  const acc = accentText("experience", t);
  // the one loud element: total years as a display number in the accent colour
  const first = Math.min(...profile.experience.map((e) => months(e.start)));
  const yrs = Math.max(1, Math.floor((months(asOf) - first) / 12));
  let b = anim(label(P, P + 14, "Experience", { fill: t.muted }), "rise");
  b += anim(text(w - P, P + 52, `${yrs}+`, { f: "display", size: 56, fill: acc, anchor: "end" }), "pop");
  b += anim(label(w - P, P + 70, "years building", { fill: t.faint, size: 9.5, anchor: "end" }), "fade");

  const items = profile.experience.slice(0, MAX);
  let y = P + 92;
  const lineX = P + 6;
  const tops = [];
  items.forEach((e, i) => {
    const hl = (e.highlights || []).slice(0, 2);
    const rowH = 64 + hl.length * 21 + 18;
    tops.push(y);
    const tx = P + 28, tw = w - tx - P;
    let c = text(tx, 0, truncate(e.role, "display", 19, tw), { f: "display", size: 19, fill: t.text });
    c += text(tx, 22, truncate(e.company, "regular", 13, tw), { f: "regular", size: 13, fill: t.muted });
    c += label(tx, 42, `${fmtYM(e.start)} — ${e.end ? fmtYM(e.end) : "now"}`, { fill: e.end ? t.faint : acc, size: 10 });
    hl.forEach((s, j) => {
      c += `<circle cx="${tx + 3}" cy="${60 + j * 21}" r="1.6" fill="${t.faint}"/>`;
      c += text(tx + 12, 64 + j * 21, truncate(s, "regular", 12.5, tw - 12), { f: "regular", size: 12.5, fill: t.muted });
    });
    b += anim(c, "rise", 0, y);
    y += rowH;
  });

  // timeline: spine draws down, then the dots pop in order
  b += `<path d="M${lineX} ${tops[0] - 4}V${tops[tops.length - 1] - 4}" stroke="${t.stroke}" stroke-width="2"${drawAttrs(0.3)}/>`;
  tops.forEach((ty, i) => {
    const cur = !items[i].end;
    b += delayed(`<circle cx="${lineX}" cy="${ty - 5}" r="${cur ? 7 : 5}" fill="${cur ? GROUP.experience.shape : t.surface}" stroke="${cur ? GROUP.experience.shape : t.faint}" stroke-width="1.5"/>`, "pop", 0.35 + i * 0.22);
  });
  if (profile.experience.length > MAX)
    b += anim(text(P + 28, h - R.pad - 6, `+${profile.experience.length - MAX} earlier roles, see LinkedIn`, { f: "mono", size: 11, fill: t.faint }), "fade");

  const decor = deco(shapes.wedge(w, h, 90, GROUP.experience.shape, 180, 270), "drift", 0.4) +
    deco(shapes.sparkle(w - 34, h - 34, 10, t.name === "dark" ? PAL.ink : PAL.paper), "spin", 0.7);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: `Experience: ${profile.current.role} at ${profile.current.company}` };
}
