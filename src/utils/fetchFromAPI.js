import axios from "axios";

const DEFAULT_PROXY_ERROR = "The video provider could not complete this request.";

export const getVideoApiErrorMessage = (error, fallback = "Unable to load videos.") => {
  if (error?.code === "VIDEO_API_NOT_CONFIGURED") {
    return "Video discovery is not configured. Add a non-empty server-side RAPIDAPI_KEY to the Streamora Vercel project and redeploy.";
  }
  if (error?.code === "VIDEO_API_NOT_SUBSCRIBED") {
    return "The RapidAPI app associated with Streamora's server key is not subscribed to YouTube v31. Activate a plan for the exact API using the same RapidAPI app as the configured key.";
  }
  if (error?.code === "VIDEO_API_RATE_LIMITED") {
    return "The YouTube provider rate limit or plan quota has been reached. Check RapidAPI usage and retry after the reset window.";
  }
  if (error?.code === "VIDEO_API_AUTH_REJECTED") {
    return "RapidAPI rejected Streamora's server credential. Verify the key belongs to the RapidAPI app with an active YouTube v31 subscription.";
  }
  if (error?.code === "VIDEO_API_UPSTREAM_ERROR") {
    return error.message || DEFAULT_PROXY_ERROR;
  }
  if (error?.code === "ERR_NETWORK" || error?.code === "ECONNABORTED") {
    return "Streamora could not reach its video service. Check your connection and retry.";
  }
  return error?.message || fallback;
};

export const fetchFromAPI = async (url) => {
  const raw = String(url || "");
  const separator = raw.indexOf("?");
  const endpoint = (separator === -1 ? raw : raw.slice(0, separator)).replace(/^\/+|\/+$/g, "").toLowerCase() || "search";

  if (!["search", "videos", "channels"].includes(endpoint)) {
    const invalid = new Error("Unsupported video endpoint.");
    invalid.code = "VIDEO_API_INVALID_ENDPOINT";
    throw invalid;
  }

  const params = new URLSearchParams(separator === -1 ? "" : raw.slice(separator + 1));
  params.set("endpoint", endpoint);

  try {
    const { data } = await axios.get(`/api/youtube?${params.toString()}`, {
      timeout: 20000,
      headers: { Accept: "application/json" },
    });
    return data;
  } catch (error) {
    const response = error?.response;
    const message = response?.data?.error || error?.message || fallbackMessage(response?.status);
    const wrapped = new Error(message);
    wrapped.status = response?.status || 0;
    wrapped.code = response?.data?.code || (response?.status === 429 ? "VIDEO_API_RATE_LIMITED" : undefined);
    wrapped.retryAfter = response?.headers?.["retry-after"] || null;
    throw wrapped;
  }
};

function fallbackMessage(status) {
  if (status === 429) return "The video provider is rate limited. Please retry later.";
  if (status >= 500) return "The video service is temporarily unavailable.";
  return DEFAULT_PROXY_ERROR;
}
