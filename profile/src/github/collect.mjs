// Collects a normalized stats snapshot from the GitHub GraphQL API + blog posts from ilramdhan.dev.
import { graphql, fetchWithRetry } from "./client.mjs";
import { USER_META, CONTRIB_YEAR, CONTRIB_RECENT, REPOS_PAGE, REPO_META, CONTRIB_TOTAL, OSS_PRS } from "./queries.mjs";

const iso = (d) => d.toISOString();

export async function collect(profile) {
  const login = profile.handle;
  const meta = (await graphql(USER_META, { login })).user;
  const createdAt = new Date(meta.createdAt);
  const now = new Date();

  // --- all-time: one contributionsCollection per year since account creation (1-year API cap)
  const allTime = {
    contributions: 0, commits: 0, prs: 0, issues: 0, reviews: 0, restricted: 0,
  };
  let recentCC = null;
  for (let from = new Date(createdAt); from < now; ) {
    const to = new Date(Math.min(from.getTime() + 365 * 86400000, now.getTime()));
    const isLast = to.getTime() >= now.getTime();
    const q = isLast ? CONTRIB_RECENT : CONTRIB_YEAR;
    // Last window: anchor to exactly (now - 1 year) so heatmap covers the full last year.
    const f = isLast ? new Date(now.getTime() - 365 * 86400000) : from;
    const cc = (await graphql(q, { login, from: iso(f), to: iso(to) })).user.contributionsCollection;
    if (isLast) {
      recentCC = cc;
      // avoid double counting the overlap between the previous window and the re-anchored last one
      const overlapDays = cc.contributionCalendar.weeks
        .flatMap((w) => w.contributionDays)
        .filter((d) => new Date(d.date + "T00:00:00Z") < from);
      allTime.contributions -= overlapDays.reduce((a, d) => a + d.contributionCount, 0);
    }
    allTime.contributions += cc.contributionCalendar.totalContributions;
    allTime.commits += cc.totalCommitContributions;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
    from = to;
  }
  // restricted (private) contributions count toward commits-ish activity; keep separate too
  allTime.commits += allTime.restricted;

  // --- repositories: paginate all owned repos
  let cursor = null, repoNodes = [], repoTotal = 0;
  do {
    const page = (await graphql(REPOS_PAGE, { login, cursor })).user.repositories;
    repoTotal = page.totalCount;
    repoNodes = repoNodes.concat(page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  const publicRepos = repoNodes.filter((r) => !r.isPrivate);
  const repos = {
    total: repoTotal,
    public: publicRepos.length,
    private: repoTotal - publicRepos.length,
    stars: publicRepos.reduce((a, r) => a + r.stargazerCount, 0),
    forks: publicRepos.reduce((a, r) => a + r.forkCount, 0),
    // language sizes across public non-fork repos (fallback weighting)
    publicLanguages: publicRepos
      .filter((r) => !r.isFork)
      .map((r) => ({ weight: 1, edges: r.languages.edges })),
  };

  // --- recently shipped: own non-fork PUBLIC repos by pushedAt, minus excluded/featured
  let recentRepos = [];
  const auto = profile.projects_auto;
  if (auto?.enabled) {
    const featured = new Set((profile.projects || []).map((p) => p.repo?.split("/")[1]).filter(Boolean));
    const excluded = new Set(auto.exclude || []);
    recentRepos = publicRepos
      .filter((r) => !r.isFork && !featured.has(r.name) && !excluded.has(r.name))
      .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))
      .slice(0, auto.limit || 6)
      .map((r) => ({ name: r.name, url: r.url, description: r.description || null, language: r.primaryLanguage?.name || null, stars: r.stargazerCount, pushedAt: r.pushedAt?.slice(0, 10) || null }));
  }
  // latest pushed public non-fork repo, featured or not (for the "Now" card)
  const latest = publicRepos.filter((r) => !r.isFork && !(auto?.exclude || []).includes(r.name))
    .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))[0];
  const latestRepo = latest ? { name: latest.name, url: latest.url, description: latest.description || null, pushedAt: latest.pushedAt?.slice(0, 10) } : null;

  // --- recent (last-year) numbers + calendar + commit-weighted languages
  const cal = recentCC.contributionCalendar;
  const recent = {
    contributions: cal.totalContributions,
    commits: recentCC.totalCommitContributions + recentCC.restrictedContributionsCount,
    prs: recentCC.totalPullRequestContributions,
    issues: recentCC.totalIssueContributions,
    reviews: recentCC.totalPullRequestReviewContributions,
    restricted: recentCC.restrictedContributionsCount,
    days: cal.weeks.flatMap((w) => w.contributionDays),
    languageWeights: (recentCC.commitContributionsByRepository || []).map((r) => ({
      weight: r.contributions.totalCount,
      edges: r.repository.languages.edges, // language names only; repo names never stored
    })),
  };

  // --- live meta for featured projects with repo slugs
  const projects = {};
  for (const p of profile.projects || []) {
    if (!p.repo) continue;
    const [owner, name] = p.repo.split("/");
    try {
      const r = (await graphql(REPO_META, { owner, name })).repository;
      if (r) projects[p.repo] = {
        stars: r.stargazerCount, forks: r.forkCount,
        language: r.primaryLanguage?.name || null, pushedAt: r.pushedAt,
      };
    } catch (err) {
      console.error(`repo meta failed for ${p.repo}: ${err.message}`);
    }
  }

  // --- blog posts (non-fatal)
  let posts = [];
  if (profile.blog?.url || profile.website) {
    try {
      posts = await collectPosts(profile.blog?.url || profile.website);
    } catch (err) {
      console.error(`blog collection failed (non-fatal): ${err.message}`);
      posts = null; // signal "use snapshot"
    }
  }

  const yearly = await nonFatal("yearly totals", () => collectYearly(login, createdAt, now));
  const oss = await nonFatal("open source PRs", () => collectOss(login));
  const wakatime = profile.wakatime?.user ? await nonFatal("wakatime", () => collectWakatime(profile.wakatime.user)) : null;

  return {
    login,
    yearly,
    oss,
    wakatime,
    latestRepo,
    createdAt: meta.createdAt,
    followers: meta.followers.totalCount,
    following: meta.following.totalCount,
    allTime,
    recent,
    repos,
    recentRepos,
    projects,
    posts,
  };
}

// --- blog: sitemap -> post pages -> og:title/og:description/datePublished (no XML dep)
const meta = (html, prop) =>
  html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']*)["']`, "i"))?.[1] ||
  html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${prop}["']`, "i"))?.[1] || null;

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

export async function collectPosts(siteUrl) {
  const origin = new URL(siteUrl).origin;
  const res = await fetchWithRetry(`${origin}/sitemap.xml`, { headers: { "User-Agent": "profile-cards" } });
  if (!res.ok) throw new Error(`sitemap HTTP ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => /\/blog\/[^/]+\/?$/.test(u));

  const posts = [];
  for (let i = 0; i < urls.length; i += 4) { // concurrency 4
    const batch = urls.slice(i, i + 4).map(async (url) => {
      try {
        const r = await fetchWithRetry(url, { headers: { "User-Agent": "profile-cards" } }, { retries: 2 });
        if (!r.ok) return null;
        const html = await r.text();
        let title = meta(html, "og:title") || html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || "";
        title = decode(title.replace(/\s*[|–-]\s*Ilham Ramadhan\s*$/i, "").trim());
        const description = decode(meta(html, "og:description") || "");
        const date = html.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1] ||
          meta(html, "article:published_time") || null;
        return title ? { title, description, date, url } : null;
      } catch { return null; }
    });
    posts.push(...(await Promise.all(batch)));
  }
  const seen = new Set();
  return posts
    .filter(Boolean)
    .filter((p) => !/\/[a-z]{2}\/blog\//.test(new URL(p.url).pathname)) // skip locale duplicates (/id/blog/...)
    .filter((p) => (seen.has(p.title) ? false : seen.add(p.title)))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .slice(0, 6);
}

// Sub-collectors return null on failure; index.mjs then keeps the previous snapshot's value.
async function nonFatal(what, fn) {
  try { return await fn(); } catch (err) { console.error(`${what} failed (non-fatal): ${err.message}`); return null; }
}

// Per calendar year since the account was created.
export async function collectYearly(login, createdAt, now) {
  const out = [];
  for (let y = createdAt.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const from = new Date(Math.max(Date.UTC(y, 0, 1), createdAt.getTime()));
    const to = new Date(Math.min(Date.UTC(y, 11, 31, 23, 59, 59), now.getTime()));
    const cc = (await graphql(CONTRIB_TOTAL, { login, from: iso(from), to: iso(to) })).user.contributionsCollection;
    out.push({ year: y, count: cc.contributionCalendar.totalContributions });
  }
  return out;
}

// PRs in public repos not owned by the user. Private repos are filtered twice (query + isPrivate).
export async function collectOss(login) {
  const q = `is:pr author:${login} -user:${login} is:public`;
  let cursor = null, opened = 0, merged = 0;
  const repos = new Map();
  for (let page = 0; page < 10; page++) { // search API caps at 1000 results
    const s = (await graphql(OSS_PRS, { q, cursor })).search;
    for (const n of s.nodes) {
      if (!n?.repository || n.repository.isPrivate) continue;
      opened++;
      if (n.merged) merged++;
      const k = n.repository.nameWithOwner;
      const r = repos.get(k) || { name: k, url: n.repository.url, owner: n.repository.owner.login, prs: 0, merged: 0 };
      r.prs++; if (n.merged) r.merged++;
      repos.set(k, r);
    }
    if (!s.pageInfo.hasNextPage) break;
    cursor = s.pageInfo.endCursor;
  }
  const top = [...repos.values()].sort((a, b) => b.prs - a.prs || a.name.localeCompare(b.name));
  const orgs = [...new Set(top.map((r) => r.owner))];
  return { opened, merged, repoCount: repos.size, top: top.slice(0, 8), orgs: orgs.slice(0, 6) };
}

// WakaTime public all-time stats (last_7_days needs auth; all_time does not).
export async function collectWakatime(user) {
  const res = await fetchWithRetry(`https://wakatime.com/api/v1/users/@${user}/stats/all_time`, { headers: { "User-Agent": "profile-cards" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()).data;
  if (!d?.total_seconds) throw new Error("no data (stats still computing?)");
  const top = (arr, n) => (arr || []).slice(0, n).map((x) => ({ name: x.name, pct: Math.round(x.percent), hours: Math.round(x.total_seconds / 3600) }));
  return {
    hours: Math.round(d.total_seconds / 3600),
    dailyAvg: d.human_readable_daily_average || null,
    since: d.human_readable_range || null,
    languages: top(d.languages, 4),
    editors: top(d.editors, 3),
    os: top(d.operating_systems, 3),
  };
}
