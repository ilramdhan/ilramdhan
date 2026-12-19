// Minimal fetch client with timeout, retry (exponential backoff + jitter) and rate-limit awareness.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function retryAfterMs(res) {
  const ra = res.headers.get("retry-after");
  if (ra && !Number.isNaN(Number(ra))) return Number(ra) * 1000;
  const reset = res.headers.get("x-ratelimit-reset");
  const remaining = res.headers.get("x-ratelimit-remaining");
  if (remaining === "0" && reset) {
    const ms = Number(reset) * 1000 - Date.now();
    if (ms > 0 && ms < 15 * 60_000) return ms + 1000;
  }
  return null;
}

export async function fetchWithRetry(url, init = {}, { retries = 4, timeoutMs = 20_000, baseDelayMs = 800 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (res.status >= 500 || res.status === 429 || res.status === 403) {
        const body = res.status === 403 ? await res.clone().text().catch(() => "") : "";
        const secondary = res.status === 403 && /rate limit/i.test(body);
        if (res.status === 403 && !secondary) return res; // real permission error, don't retry
        if (attempt === retries) return res;
        const wait = retryAfterMs(res) ?? baseDelayMs * 2 ** attempt + Math.random() * 400;
        console.error(`HTTP ${res.status} from ${new URL(url).host}, retrying in ${Math.round(wait)}ms (attempt ${attempt + 1}/${retries})`);
        await sleep(wait);
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      const wait = baseDelayMs * 2 ** attempt + Math.random() * 400;
      console.error(`${err.name || "Error"}: ${err.message}, retrying in ${Math.round(wait)}ms (attempt ${attempt + 1}/${retries})`);
      await sleep(wait);
    }
  }
  throw lastErr ?? new Error(`fetch failed: ${url}`);
}

export function getToken() {
  return process.env.GH_TOKEN || process.env.GITHUB_TOKEN || null;
}

// GraphQL call. Tolerates partial data: returns data; throws only when data is unusable.
export async function graphql(query, variables) {
  const token = getToken();
  if (!token) throw new Error("Set GH_TOKEN or GITHUB_TOKEN (e.g. GH_TOKEN=$(gh auth token)).");
  const res = await fetchWithRetry("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "profile-cards",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  if (json.errors?.length) {
    if (!json.data || !json.data.user) throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors).slice(0, 500)}`);
    console.error(`GraphQL partial errors (continuing with partial data): ${JSON.stringify(json.errors).slice(0, 300)}`);
  }
  return json.data;
}
