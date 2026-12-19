import { text, label, anim, tile, rollNumber, shapes, deco } from "../render/svg.mjs";
import { truncate, width } from "../render/fonts.mjs";
import { GROUP, accentText, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./experience.mjs";
import { capCertifications } from "../stats/derive.mjs";

export function tiles({ profile }) {
  return [{ key: "education", slot: "half", group: "career", href: profile.linkedin?.certifications, alt: `Education and ${profile.certifications.length} certifications`, draw: (t) => draw(profile, t) }];
}

function draw(profile, t) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  const acc = accentText("education", t);
  let b = anim(label(P, P + 14, "Education", { fill: t.muted }), "rise");
  let y = P + 30;
  const tw = w - R.pad * 2;
  profile.education.slice(0, 2).forEach((e) => {
    let c = tile(0, 0, tw, 62, t);
    c += text(16, 26, truncate(e.school, "semibold", 14, tw - 110), { f: "semibold", size: 14, fill: t.text });
    c += text(tw - 16, 26, e.year, { f: "mono", size: 10.5, fill: t.faint, anchor: "end" });
    c += text(16, 46, truncate(e.degree, "regular", 12, tw - 32), { f: "regular", size: 12, fill: t.muted });
    b += anim(c, "rise", R.pad, y);
    y += 62 + 10;
  });

  // certifications: big count as the card's single accent, list capped at 2 per issuer
  y += 18;
  const certs = profile.certifications || [];
  const { shown } = capCertifications(certs, 2, 8);
  b += anim(label(P, y + 12, "Certifications", { fill: t.muted }), "rise");
  const n = String(certs.length);
  b += anim(rollNumber(w - P, y + 30, n, { size: 52, fill: acc, anchor: "end", delay: 0.4 }), "rise");
  y += 46;
  shown.forEach((c) => {
    const right = [c.issuer, c.year].filter(Boolean).join(" · ");
    const right_ = truncate(right, "mono", 9.5, 120);
    const rw = width(right_, "mono", 9.5) + 14;
    let m = `<circle cx="4" cy="-4" r="2.5" fill="${GROUP.education.shape}"/>`;
    m += text(16, 0, truncate(c.name, "regular", 12.5, tw - 20 - rw), { size: 12.5, fill: t.text });
    m += text(w - P * 2, 0, right_, { f: "mono", size: 9.5, fill: t.faint, anchor: "end" });
    b += anim(m, "rise", P, y);
    y += 27;
  });

  const decor = deco(shapes.rings(w + 6, -6, 34, GROUP.education.shape, 3, 12, 1.4, 0.7), "spin", 0.35);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: `Education and ${certs.length} certifications` };
}
