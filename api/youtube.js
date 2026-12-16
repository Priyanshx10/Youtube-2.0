const axios = require("axios");

const ALLOWED_ENDPOINTS = new Set(["search", "videos", "channels"]);

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  const apiHost = process.env.RAPIDAPI_HOST || "youtube-v31.p.rapidapi.com";

  if (!apiKey) {
    return res.status(503).json({
      error: "Video search is not configured. Add RAPIDAPI_KEY in Vercel project environment variables.",
      code: "VIDEO_API_NOT_CONFIGURED",
    });
  }

  const endpoint = String(req.query.endpoint || "search").toLowerCase();
  if (!ALLOWED_ENDPOINTS.has(endpoint)) {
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
    return res.status(200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 502;
    const upstreamMessage = error.response?.data?.message || error.response?.data?.error;
    console.error("YouTube provider request failed", {
      status,
      message: upstreamMessage || error.message,
    });
    return res.status(status >= 400 && status < 600 ? status : 502).json({
      error: status === 401 || status === 403
        ? "The video provider rejected the API credentials. Check RAPIDAPI_KEY and RAPIDAPI_HOST."
        : status === 429
          ? "The video provider quota or rate limit has been reached."
          : "The video provider is temporarily unavailable.",
      code: status === 429 ? "VIDEO_API_RATE_LIMITED" : "VIDEO_API_UPSTREAM_ERROR",
    });
  }
};
