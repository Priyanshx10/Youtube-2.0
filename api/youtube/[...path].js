const API_HOST = "youtube-v31.p.rapidapi.com";
const ALLOWED_ENDPOINTS = new Set(["search", "videos", "channels"]);
const ALLOWED_PARAMS = new Set(["part", "q", "type", "channelId", "order", "id", "maxResults", "relatedToVideoId"]);

const requestCounts = new Map();
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 90;

function isRateLimited(ip) {
  const now = Date.now();
  if (requestCounts.size > 5_000) {
    for (const [address, entry] of requestCounts) {
      if (now - entry.startedAt >= RATE_WINDOW_MS) requestCounts.delete(address);
      if (requestCounts.size <= 4_000) break;
    }
  }

  const current = requestCounts.get(ip);
  if (!current || now - current.startedAt >= RATE_WINDOW_MS) {
    requestCounts.set(ip, { startedAt: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > RATE_LIMIT;
}

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawPath = Array.isArray(req.query.path) ? req.query.path.join("/") : String(req.query.path || "");
  const endpoint = rawPath.replace(/^\\/+|\\/+$/g, "");
  if (!ALLOWED_ENDPOINTS.has(endpoint)) {
    return res.status(404).json({ error: "Unsupported video API endpoint." });
  }

  const realIp = req.headers["x-real-ip"];
  const forwardedFor = req.headers["x-forwarded-for"];
  const ipValue = realIp || (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor);
  const ip = String(ipValue || "unknown").split(",")[0].trim().slice(0, 64);
  if (isRateLimited(ip)) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ error: "Too many requests. Please wait a minute and try again." });
  }

  const key = process.env.RAPIDAPI_KEY;
  if (!key) return res.status(503).json({ error: "Video API is not configured." });

  const target = new URL(`https://${API_HOST}/${endpoint}`);
  for (const [name, value] of Object.entries(req.query)) {
    if (name === "path" || !ALLOWED_PARAMS.has(name)) continue;
    const values = Array.isArray(value) ? value : [value];
    for (const entry of values) {
      if (entry == null) continue;
      const text = String(entry);
      if (text.length > (name === "q" ? 200 : 500)) {
        return res.status(400).json({ error: "A query parameter is too long." });
      }
      target.searchParams.append(name, text);
    }
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: {
        "x-rapidapi-key": key,
        "x-rapidapi-host": API_HOST,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10_000),
    });
    const contentType = upstream.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return res.status(502).json({ error: "The video provider returned an unexpected response." });
    }
    const body = await upstream.json();
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(upstream.status).json(body);
  } catch {
    return res.status(502).json({ error: "The video provider is temporarily unavailable. Please try again." });
  }
};
