const API_HOST = "youtube-v31.p.rapidapi.com";

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.RAPIDAPI_KEY;
  if (!key) return res.status(503).json({ error: "Video API is not configured. Add RAPIDAPI_KEY in Vercel project settings." });

  const rawPath = Array.isArray(req.query.path) ? req.query.path.join("/") : (req.query.path || "");
  const safePath = String(rawPath).replace(/^\/+|\/+$/g, "");
  if (!safePath || safePath.split("/").some((part) => part === "..")) {
    return res.status(400).json({ error: "A valid API endpoint is required." });
  }

  const target = new URL(`https://${API_HOST}/${safePath}`);
  for (const [name, value] of Object.entries(req.query)) {
    if (name === "path") continue;
    if (Array.isArray(value)) value.forEach((entry) => target.searchParams.append(name, entry));
    else if (value != null) target.searchParams.set(name, value);
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": API_HOST, Accept: "application/json" },
    });
    const body = await upstream.text();
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    return res.status(upstream.status).send(body);
  } catch {
    return res.status(502).json({ error: "The video provider is temporarily unavailable. Please try again." });
  }
};
