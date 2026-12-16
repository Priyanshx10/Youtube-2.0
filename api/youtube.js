const axios = require("axios");

const ALLOWED_ENDPOINTS = new Set(["search", "videos", "channels"]);
const CACHE_CONTROL = "public, s-maxage=120, stale-while-revalidate=600";

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  const apiHost = process.env.RAPIDAPI_HOST || "youtube-v31.p.rapidapi.com";

  if (!apiKey) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      error: "Video search is not configured. Add RAPIDAPI_KEY in Vercel project environment variables.",
      code: "VIDEO_API_NOT_CONFIGURED",
    });
  }

  const endpoint = String(req.query.endpoint || "search").toLowerCase();
  if (!ALLOWED_ENDPOINTS.has(endpoint)) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(400).json({ error: "Unsupported YouTube API endpoint." });
  }

  const params = { ...req.query };
  delete params.endpoint;

  try {
    const response = await axios.get(`https://${apiHost}/${endpoint}`, {
      params,
      timeout: 15000,
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": apiHost,
      },
    });

    // Search results are public and identical for the same query. Edge caching
    // prevents every visitor/refresh from consuming a fresh provider request.
    res.setHeader("Cache-Control", CACHE_CONTROL);
    return res.status(200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 502;
    const upstreamMessage = error.response?.data?.message || error.response?.data?.error;
    const messageText = String(upstreamMessage || "").toLowerCase();

    console.error("YouTube provider request failed", {
      status,
      message: upstreamMessage || error.message,
    });

    res.setHeader("Cache-Control", "no-store");

    if (status === 403 && messageText.includes("not subscribed")) {
      return res.status(403).json({
        error: "The RapidAPI application used by Streamora is not subscribed to YouTube v31. Subscribe to the exact YouTube v31 API with the same RapidAPI account/application as the configured key.",
        code: "VIDEO_API_NOT_SUBSCRIBED",
      });
    }

    if (status === 429) {
      const retryAfter = error.response?.headers?.["retry-after"];
      if (retryAfter) res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: "The YouTube provider rate limit or plan quota has been reached. Check RapidAPI usage and wait until the limit resets before retrying.",
        code: "VIDEO_API_RATE_LIMITED",
      });
    }

    if (status === 401 || status === 403) {
      return res.status(status).json({
        error: "RapidAPI rejected the configured credential. Verify that RAPIDAPI_KEY belongs to an account with an active YouTube v31 subscription.",
        code: "VIDEO_API_AUTH_REJECTED",
      });
    }

    return res.status(status >= 400 && status < 600 ? status : 502).json({
      error: "The video provider is temporarily unavailable.",
      code: "VIDEO_API_UPSTREAM_ERROR",
    });
  }
};
