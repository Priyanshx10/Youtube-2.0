import axios from "axios";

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
