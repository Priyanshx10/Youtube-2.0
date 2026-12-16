import axios from "axios";

export const getVideoApiErrorMessage = (error, fallback = "Unable to load videos.") => {
  if (error?.code === "VIDEO_API_NOT_CONFIGURED") {
    return "Video discovery is not configured yet. Add a valid RAPIDAPI_KEY to the Streamora Vercel project and redeploy.";
  }
  if (error?.code === "VIDEO_API_NOT_SUBSCRIBED") {
    return "Streamora's RapidAPI app is not subscribed to YouTube v31. Open the exact YouTube v31 API page on RapidAPI, activate a plan (including a free plan if offered), and make sure the subscription uses the same RapidAPI app/key configured in Vercel.";
  }
  if (error?.code === "VIDEO_API_RATE_LIMITED") {
    return "The YouTube provider has limited requests or the plan quota is exhausted. Check Usage on RapidAPI and wait for the provider limit to reset before retrying.";
  }
  if (error?.code === "VIDEO_API_AUTH_REJECTED") {
    return "RapidAPI rejected the configured key. Check that RAPIDAPI_KEY is the key for the RapidAPI account with an active YouTube v31 subscription.";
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
