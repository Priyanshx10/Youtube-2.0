const axios = require("axios");

const ALLOWED_ENDPOINT_PARAMS = {
  search: new Set([
    "part", "q", "type", "channelId", "order", "maxResults",
    "pageToken", "relatedToVideoId", "safeSearch", "regionCode",
    "relevanceLanguage",
  ]),
  videos: new Set(["part", "id"]),
  channels: new Set(["part", "id"]),
};
const CACHE_CONTROL = "public, s-maxage=120, stale-while-revalidate=600";

function validateAndBuildParams(endpoint, query) {
  const allowed = ALLOWED_ENDPOINT_PARAMS[endpoint];
  const params = {};

  for (const [name, rawValue] of Object.entries(query)) {
    if (name === "endpoint") continue;
    if (!allowed.has(name)) {
      return { error: `Unsupported query parameter: ${name}` };
    }
    if (Array.isArray(rawValue)) {
      return { error: `Query parameter ${name} must be provided only once.` };
    }
    if (rawValue == null) continue;

    const value = String(rawValue).trim();
    if (!value) continue;
    const maxLength = name === "q" ? 200 : name === "pageToken" ? 2048 : 500;
    if (value.length > maxLength) {
      return { error: `Query parameter ${name} is too long.` };
    }
    params[name] = value;
  }

  if (!params.part) return { error: "The part query parameter is required." };

  if (endpoint === "search") {
    if (!params.q && !params.channelId && !params.relatedToVideoId) {
      return { error: "Search requires q, channelId, or relatedToVideoId." };
    }
    if (params.maxResults != null) {
      const maxResults = Number(params.maxResults);
      if (!Number.isInteger(maxResults) || maxResults < 1 || maxResults > 50) {
        return { error: "maxResults must be an integer between 1 and 50." };
      }
      params.maxResults = String(maxResults);
    }
    if (params.safeSearch && !["none", "moderate", "strict"].includes(params.safeSearch)) {
      return { error: "safeSearch must be none, moderate, or strict." };
    }
    if (params.type && !["video", "channel", "playlist"].includes(params.type)) {
      return { error: "Unsupported search result type." };
    }
    if (params.regionCode && !/^[A-Za-z]{2}$/.test(params.regionCode)) {
      return { error: "regionCode must be a two-letter country code." };
    }
  } else if (!params.id) {
    return { error: "The id query parameter is required." };
  }

  return { params };
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const endpoint = String(req.query.endpoint || "search").toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_ENDPOINT_PARAMS, endpoint)) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(400).json({ error: "Unsupported YouTube API endpoint." });
  }

  const { params, error: validationError } = validateAndBuildParams(endpoint, req.query);
  if (validationError) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(400).json({ error: validationError, code: "VIDEO_API_INVALID_REQUEST" });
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

  try {
    const response = await axios.get(`https://${apiHost}/${endpoint}`, {
      params,
      timeout: 15000,
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": apiHost,
        Accept: "application/json",
      },
    });

    res.setHeader("Cache-Control", CACHE_CONTROL);
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 502;
    const upstreamMessage = error.response?.data?.message || error.response?.data?.error;
    const messageText = String(upstreamMessage || "").toLowerCase();

    console.error("YouTube provider request failed", {
      endpoint,
      status,
      message: upstreamMessage || error.message,
    });

    res.setHeader("Cache-Control", "no-store");

    if (status === 403 && messageText.includes("not subscribed")) {
      return res.status(403).json({
        error: "The RapidAPI application used by Streamora is not subscribed to YouTube v31. Check the subscription for the same RapidAPI app/key configured in Vercel.",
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
