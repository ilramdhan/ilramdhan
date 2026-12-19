import { text, label, anim, sq, rollNumber, ring, shapes, deco, fmt } from "../render/svg.mjs";
import { width, truncate } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";

const C = LOUD.oss;

// Public PRs into repos the user does not own. Private repo names are never stored (collectOss filters them).
export function tiles({ stats, profile }) {
  const ex = profile.oss?.exclude || [];
  const exOwners = new Set(ex.map((r) => r.split("/")[0]));
  const o = stats.oss && { ...stats.oss, top: stats.oss.top.filter((r) => !ex.includes(r.name)), orgs: stats.oss.orgs.filter((x) => !exOwners.has(x)) };
  if (!o || !o.opened) return [];
  return [{ key: "oss", slot: "full", href: `https://github.com/pulls?q=is%3Apr+author%3A${profile.handle}+-user%3A${profile.handle}+is%3Apublic`, alt: `${fmt(o.merged)} of ${fmt(o.opened)} pull requests merged in ${o.repoCount} public repos`, draw: () => draw(o) }];
}

function draw(o) {
  const w = W.full, h = 300, P = R.pad + 12;
  const rate = o.merged / o.opened;
  let b = anim(label(P, P + 14, "Open source & collaboration · public repos I don't own", { fill: C.sub }), "rise");

  // left: ring with the merge rate
  const rr = 74, rcx = P + rr + 6, rcy = h / 2 + 18;
  b += anim(
    ring(rcx, rcy, rr, rate, { color: PAL.ink, track: "rgba(18,18,18,.15)", sw: 16, delay: 0.35 }) +
      text(rcx, rcy + 10, `${Math.round(rate * 100)}%`, { f: "display", size: 38, fill: C.fg, anchor: "middle" }) +
      label(rcx, rcy + 30, "merged", { fill: C.sub, size: 9.5, anchor: "middle" }),
    "pop"
  );

  // middle: big numbers
  const mx = rcx + rr + 40;
  b += anim(rollNumber(mx - 3, P + 30 + 72, fmt(o.merged), { size: 90, fill: C.fg, delay: 0.3 }), "rise");
  b += anim(text(mx, P + 30 + 72 + 30, "pull requests merged", { f: "display", size: 24, fill: C.fg }), "rise");
  b += anim(text(mx, P + 30 + 72 + 54, `${fmt(o.opened)} opened · ${o.repoCount} repos`, { f: "mono", size: 12, fill: C.sub }), "rise");
  // org chips
  let ox = mx;
  for (const org of o.orgs.slice(0, 4)) {
    const s = `@${org}`, pw = width(s, "semibold", 12) + 24;
    if (ox + pw > 560) break;
    b += anim(sq(0, 0, pw, 28, { r: "pill", fill: PAL.ink }) + text(12, 18.5, s, { f: "semibold", size: 12, fill: C.bg }), "pop", ox, h - R.pad - 28 - 8);
    ox += pw + 8;
  }

  // right: top repos list in an inset tile
  const lx = 590, lw = w - lx - R.pad, lh = h - R.pad * 2 - 20, ly = R.pad + 20;
  let c = sq(0, 0, lw, lh, { fill: PAL.ink, opacity: 0.1 });
  c += label(16, 26, "Top repos", { fill: C.sub, size: 9.5 });
  o.top.slice(0, 5).forEach((r, i) => {
    const yy = 52 + i * 38;
    c += text(16, yy + 4, truncate(r.name, "semibold", 13, lw - 90), { f: "semibold", size: 13, fill: C.fg });
    c += text(lw - 16, yy + 4, `${r.merged}/${r.prs}`, { f: "mono", size: 11, fill: C.sub, anchor: "end" });
    c += sq(16, yy + 12, lw - 32, 4, { r: "pill", fill: PAL.ink, opacity: 0.12 });
    c += `<g class="sweep" style="animation-delay:${(0.7 + i * 0.07).toFixed(2)}s">${sq(16, yy + 12, Math.max(4, ((lw - 32) * r.prs) / o.top[0].prs), 4, { r: "pill", fill: PAL.ink })}</g>`;
  });
  b += anim(c, "rise", lx, ly);

  const decor =
    deco(shapes.blob(lx - 40, h, 140, PAL.blue, 0.35), "fade", 0) +
    deco(shapes.squiggle(mx, 26, 160, 6, PAL.ink, 6, 3, 0.2), "fade", 0.3) +
    deco(shapes.wedge(w, h, 44, PAL.lime, 180, 270), "drift", 0.35) +
    deco(shapes.sparkle(lx - 30, 56, 14, PAL.ink), "spin", 0.5) +
    shapes.grain(w, h, 0.06);
  return { w, h, body: b, decor, bg: C.bg, title: `Open source: ${fmt(o.merged)} of ${fmt(o.opened)} PRs merged across ${o.repoCount} public repos` };
}
