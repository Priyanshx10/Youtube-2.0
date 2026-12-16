import axios from "axios";

export const getVideoApiErrorMessage = (error, fallback = "Unable to load videos.") => {
  if (error?.code === "VIDEO_API_NOT_CONFIGURED") {
    return "Video discovery is not configured yet. Add a valid RAPIDAPI_KEY to the Streamora Vercel project and redeploy.";
  }
  if (error?.code === "VIDEO_API_RATE_LIMITED") {
    return "The video provider rate limit has been reached. Please wait a little and try again.";
  }
  if (error?.code === "VIDEO_API_UPSTREAM_ERROR") {
    return error.message || "The video provider rejected the request. Check the RapidAPI key and subscription.";
  }
  return error?.message || fallback;
};

export const fetchFromAPI = async (url) => {
  const [endpoint = "search", ...queryParts] = String(url).split("?");
  const params = new URLSearchParams(queryParts.join("?"));
  params.set("endpoint", endpoint);

  try {
    const { data } = await axios.get(`/api/youtube?${params.toString()}`, {
      timeout: 20000,
      headers: { Accept: "application/json" },
    });
    return data;
  } catch (error) {
    const message = error.response?.data?.error || error.message || "Unable to load videos.";
    const wrapped = new Error(message);
    wrapped.status = error.response?.status;
    wrapped.code = error.response?.data?.code;
    throw wrapped;
  }
};
