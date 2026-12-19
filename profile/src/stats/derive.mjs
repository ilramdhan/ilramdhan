// Pure derivations from the raw snapshot: streaks, rhythms, language shares.

export function deriveActivity(days) {
  const monthly = new Map(); // "YYYY-MM" -> count, insertion-ordered
  const weekday = Array(7).fill(0);
  let longest = 0, run = 0, activeDays = 0, biggestDay = { date: null, count: 0 };
  for (const d of days) {
    const m = d.date.slice(0, 7);
    monthly.set(m, (monthly.get(m) || 0) + d.contributionCount);
    weekday[d.weekday] += d.contributionCount;
    if (d.contributionCount > 0) { activeDays++; run++; longest = Math.max(longest, run); } else run = 0;
    if (d.contributionCount > biggestDay.count) biggestDay = { date: d.date, count: d.contributionCount };
  }
  // Current streak: today may still be empty — start from yesterday in that case.
  let current = 0;
  const rev = [...days].reverse();
  if (rev.length && rev[0].contributionCount === 0) rev.shift();
  for (const d of rev) { if (d.contributionCount > 0) current++; else break; }
  return { monthly: [...monthly.entries()], weekday, activeDays, longestStreak: longest, currentStreak: current, biggestDay };
}

// Weighted language shares with largest-remainder rounding to whole % summing to 100.
export function languageShares(weighted, topN = 6, exclude = ["HTML", "CSS", "SCSS", "Dockerfile", "Makefile", "Shell"]) {
  const totals = new Map();
  for (const { weight, edges } of weighted) {
    const sum = (edges || []).reduce((a, e) => a + e.size, 0);
    if (!sum || !weight) continue;
    for (const e of edges) {
      if (exclude.includes(e.node.name)) continue;
      totals.set(e.node.name, (totals.get(e.node.name) || 0) + (weight * e.size) / sum);
    }
  }
  const all = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const top = all.slice(0, topN).map(([name, v]) => ({ name, v }));
  const s = top.reduce((a, l) => a + l.v, 0);
  if (!s) return [];
  top.forEach((l) => (l.pct = (l.v / s) * 100));
  const rounded = top.map((l) => Math.floor(l.pct));
  let left = 100 - rounded.reduce((a, b) => a + b, 0);
  top
    .map((l, i) => [l.pct - rounded[i], i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => { if (left-- > 0) rounded[i]++; });
  return top.map((l, i) => ({ name: l.name, pct: rounded[i] }));
}

export function yearsOnGitHub(createdAt, now = new Date()) {
  return Math.max(1, Math.floor((now - new Date(createdAt)) / (365.25 * 86400000)));
}

// Wrapped-style personality, rule-based and explainable. First matching rule wins.
export function personality(act, languages) {
  const total = act.weekday.reduce((a, b) => a + b, 0) || 1;
  const weekend = (act.weekday[0] + act.weekday[6]) / total;
  if (weekend > 0.35) return { label: "Weekend Warrior", why: `${Math.round(weekend * 100)}% of contributions land on weekends` };
  if (act.activeDays >= 290) return { label: "Always Shipping", why: `active on ${act.activeDays} of the last 365 days` };
  if (act.longestStreak >= 30) return { label: "The Marathoner", why: `${act.longestStreak} days in a row at best` };
  if (languages.length >= 5 && (languages[0]?.pct ?? 100) < 45) return { label: "The Polyglot", why: `${languages.length} languages, none above 45%` };
  return { label: "The Steady Builder", why: `active on ${act.activeDays} days this year` };
}

// Newest first, at most `perIssuer` per issuer, at most `max` overall. Returns {shown, more}.
export function capCertifications(certs, perIssuer = 2, max = 8) {
  const sorted = certs.map((c, i) => [c, i]).sort((a, b) => String(b[0].year || "0").localeCompare(String(a[0].year || "0")) || a[1] - b[1]).map(([c]) => c);
  const seen = new Map(), shown = [];
  for (const c of sorted) {
    const k = (c.issuer || "").toLowerCase();
    if ((seen.get(k) || 0) >= perIssuer) continue;
    seen.set(k, (seen.get(k) || 0) + 1);
    shown.push(c);
    if (shown.length === max) break;
  }
  return { shown, more: certs.length - shown.length };
}

export function derive(snapshot) {
  const activity = deriveActivity(snapshot.recent.days);
  let languages = languageShares(snapshot.recent.languageWeights || []);
  if (!languages.length) languages = languageShares(snapshot.repos.publicLanguages || []);
  return { ...snapshot, activity, languages, years: yearsOnGitHub(snapshot.createdAt), persona: personality(activity, languages) };
}
