// Clickable lists: one SVG per item so the README can wrap each in <a href>.
// Featured projects, recently shipped repos, writing, socials, plus "more" link pills.
import { readFileSync } from "node:fs";
import { text, label, anim, sq, shapes, deco, fmt } from "../render/svg.mjs";
import { truncate, width, wrap } from "../render/fonts.mjs";
import { GROUP, accentText, CYCLE, PAL, R } from "../render/theme.mjs";
import { W, arrow, star, icon, fmtDate } from "./kit.mjs";
import { capCertifications } from "../stats/derive.mjs";

const SOCIAL = JSON.parse(readFileSync(new URL("../../assets/icons/socials.json", import.meta.url), "utf8"));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const host = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function posts({ profile, stats }) {
  const live = Array.isArray(stats.posts) && stats.posts.length ? stats.posts : null;
  return (live || profile.blog_posts || []).slice(0, 4);
}

// Section header: big display title + small mono note, one accent shape. Not linked unless href.
export function header(key, title, note, group, href) {
  return {
    key: `h-${key}`, slot: "full", href, alt: title, header: true,
    draw: (t) => {
      const w = W.full, h = 84, P = R.pad + 12;
      let b = anim(text(P + 30, 52, title, { f: "display", size: 30, fill: t.text }), "rise");
      if (note) b += anim(text(w - P, 50, note, { f: "mono", size: 11.5, fill: t.faint, anchor: "end" }), "fade");
      b += anim(shapes.sparkle(P + 10, 42, 11, GROUP[group].shape), "spin");
      return { w, h, body: b, bg: t.surface, stroke: t.stroke, title };
    },
  };
}

function projectTile(p, i, live, t) {
  const w = W.third, h = 236, P = R.pad;
  const color = CYCLE[i % CYCLE.length];
  const darkInk = [PAL.lime, PAL.pink, PAL.orange, PAL.teal].includes(color);
  // top colour band = the one accent of the tile; band is a concentric inner tile
  let b = anim(sq(10, 10, w - 20, 92, { r: R.card - 10, fill: color }), "fade");
  const bigInitial = p.name.replace(/[^A-Za-z0-9]/g, "")[0]?.toUpperCase() || "#";
  const deco_ = [
    shapes.circle(w - 40, 30, 46, PAL.paper, 0.22), shapes.rings(w - 30, 100, 30, darkInk ? PAL.ink : PAL.paper, 3, 12, 1.4, 0.3),
    shapes.squiggle(w - 140, 82, 110, 6, darkInk ? PAL.ink : PAL.paper, 4, 3, 0.35), shapes.dots(w - 120, 28, 6, 3, 12, darkInk ? PAL.ink : PAL.paper, 1.8, 0.35),
  ][i % 4];
  b += `<g clip-path="url(#band${i})"><clipPath id="band${i}"><path d="${sq(10, 10, w - 20, 92, { r: R.card - 10 }).match(/d="([^"]+)"/)[1]}"/></clipPath>${deco(deco_, "pop", 0.2)}</g>`;
  b += anim(text(28, 88, bigInitial, { f: "display", size: 64, fill: darkInk ? PAL.ink : PAL.paper }), "rise");
  b += anim(arrow(w - 10 - 14 - 28, 24, { fill: darkInk ? PAL.ink : PAL.paper, color: darkInk ? color : PAL.ink }), "pop");

  b += anim(text(P + 2, 136, truncate(p.name, "display", 20, w - P * 2), { f: "display", size: 20, fill: t.text }), "rise");
  wrap(p.description, "regular", 12.5, w - P * 2 - 4, 2).forEach((l, j) => (b += anim(text(P + 2, 160 + j * 18, l, { size: 12.5, fill: t.muted }), "rise")));
  // meta row
  let mx = P + 2, my = h - P - 2;
  let meta = "";
  if (live?.stars > 0) {
    meta += star(mx, my - 10, t.muted);
    meta += text(mx + 15, my, fmt(live.stars), { f: "mono", size: 10.5, fill: t.muted });
    mx += 15 + width(fmt(live.stars), "mono", 10.5) + 12;
  }
  const lang = live?.language || p.stack?.[0];
  if (lang) { meta += text(mx, my, lang, { f: "mono", size: 10.5, fill: t.faint }); mx += width(lang, "mono", 10.5) + 12; }
  if (p.url) meta += sq(w - P - 46, my - 13, 46, 18, { r: "pill", fill: GROUP.projects.shape }) + label(w - P - 23, my - 0.5, "Live", { fill: PAL.ink, size: 9, anchor: "middle" });
  b += anim(meta, "fade");
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: `${p.name}: ${p.description}` };
}

function repoTile(r, i, t) {
  const w = W.third, h = 108, P = R.pad;
  const acc = GROUP.shipped.shape;
  let b = anim(sq(P, P, 8, 8, { r: "pill", fill: acc }), "pop");
  b += anim(label(P + 16, P + 8, fmtDate(r.pushedAt) || "recent", { fill: t.faint, size: 9.5 }), "fade");
  b += anim(arrow(w - P - 24, P - 6, { fill: t.tile, color: t.text, s: 24 }), "pop");
  b += anim(text(P, 64, truncate(r.name, "display", 18, w - P * 2), { f: "display", size: 18, fill: t.text }), "rise");
  const meta = [r.language, r.stars > 0 ? `★ ${fmt(r.stars)}` : null].filter(Boolean).join("  ·  ") || "repository";
  b += anim(text(P, 88, truncate(meta, "mono", 10.5, w - P * 2), { f: "mono", size: 10.5, fill: accentText("shipped", t) }), "fade");
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: `${r.name}${r.description ? `: ${r.description}` : ""}` };
}

function postTile(p, i, t) {
  const w = W.half, h = 150, P = R.pad + 4;
  const acc = accentText("writing", t);
  let b = anim(label(P, P + 12, fmtDate(p.date?.slice(0, 10)) || "post", { fill: acc, size: 10 }), "rise");
  b += anim(arrow(w - P - 26, P - 4, { fill: t.tile, color: t.text, s: 26 }), "pop");
  wrap(p.title, "display", 19, w - P * 2 - 10, 2).forEach((l, j) => (b += anim(text(P, P + 46 + j * 24, l, { f: "display", size: 19, fill: t.text }), "rise")));
  if (p.description) b += anim(text(P, h - P + 2, truncate(p.description, "regular", 12, w - P * 2 - 44), { size: 12, fill: t.muted }), "fade");
  const decor = deco(shapes.wedge(w, h, 56, GROUP.writing.shape, 180, 270), "drift", 0.3);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: p.title };
}

// Social pill tile: icon + label + handle.
function socialTile(s, t) {
  // Concentric with the pill (r = h/2): circle inset equally on top, left and bottom.
  const w = W.quarter, h = 72, D = 40, I = (h - D) / 2, P = I;
  const d = SOCIAL[s.icon];
  let b = anim(sq(I, I, D, D, { r: D / 2, fill: t.text }) + (d ? icon(d, I + 8, I + 8, 24, t.surface) : ""), "pop");
  b += anim(text(I + D + 12, h / 2 - 2, s.label, { f: "display", size: 16, fill: t.text }), "rise");
  b += anim(text(I + D + 12, h / 2 + 14, truncate(s.handle || host(s.url), "mono", 10, w - I * 2 - D - 16), { f: "mono", size: 10, fill: t.faint }), "fade");
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, r: h / 2, title: s.label };
}

// Linked "more" pill (centered text + arrow), e.g. "+42 more certifications on LinkedIn".
export function morePill(key, str, href, slot = "half", group = "more") {
  return {
    key: `more-${key}`, slot, href, alt: str, group: "more",
    draw: (t) => {
      const w = W[slot], h = 56;
      const acc = accentText(group, t);
      const tw = width(str, "semibold", 14);
      const x = (w - tw - 34) / 2;
      let b = anim(text(x, 34, str, { f: "semibold", size: 14, fill: t.text }), "rise");
      b += anim(arrow(x + tw + 10, 16, { fill: acc, color: t.surface, s: 24 }), "pop");
      return { w, h, body: b, bg: t.surface, stroke: t.stroke, r: h / 2, title: str };
    },
  };
}

export function tiles(ctx) {
  const { profile, stats } = ctx;
  const out = [];

  const projects = profile.projects.slice(0, 9);
  out.push(header("projects", "Featured projects", `${projects.length} picks · click a card to open it`, "projects"));
  projects.forEach((p, i) => {
    const live = p.repo ? stats.projects?.[p.repo] : null;
    out.push({ key: `project-${slug(p.name)}`, slot: "third", group: "projects", href: p.url || `https://github.com/${p.repo}`, alt: `${p.name}: ${p.description}`, draw: (t) => projectTile(p, i, live, t) });
  });

  const repos = (stats.recentRepos || []).slice(0, 6);
  if (repos.length) {
    out.push(header("shipped", "Recently shipped", "latest pushes · public repos", "shipped", `https://github.com/${profile.handle}?tab=repositories&sort=updated`));
    repos.forEach((r, i) => out.push({ key: `repo-${slug(r.name)}`, slot: "third", group: "shipped", href: r.url || `https://github.com/${profile.handle}/${r.name}`, alt: r.name, draw: (t) => repoTile(r, i, t) }));
  }

  const list = posts(ctx);
  if (list.length) {
    const blog = profile.blog?.url || `${profile.website}/blog`;
    out.push(header("writing", "Latest writing", host(blog), "writing", blog));
    list.forEach((p, i) => out.push({ key: `post-${slug(p.title)}`, slot: "half", group: "writing", href: p.url, alt: p.title, draw: (t) => postTile(p, i, t) }));
  }

  // certifications overflow + experience on LinkedIn
  const { more } = capCertifications(profile.certifications || [], 2, 8);
  out.push(morePill("certs", more > 0 ? `+${more} more certifications` : "All certifications", profile.linkedin?.certifications || profile.socials.find((s) => s.icon === "linkedin")?.url, "half", "education"));
  out.push(morePill("experience", "Full experience on LinkedIn", profile.linkedin?.experience || profile.socials.find((s) => s.icon === "linkedin")?.url, "half", "experience"));

  out.push(header("connect", "Connect", "say hi anywhere", "connect"));
  profile.socials.forEach((s) => out.push({ key: `social-${s.icon}`, slot: "quarter", group: "socials", href: s.url, alt: s.label, draw: (t) => socialTile(s, t) }));
  out.push({ key: "social-email", slot: "quarter", group: "socials", href: `mailto:${profile.email}`, alt: "Email", draw: (t) => socialTile({ label: "Email", icon: "email", handle: profile.email }, t) });
  return out;
}
