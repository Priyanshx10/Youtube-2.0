const API_BASE = "/api/youtube";

export async function fetchFromAPI(endpoint) {
  const path = String(endpoint || "").replace(/^\/+/, "");
  const response = await fetch(`${API_BASE}/${path}`, {
    headers: { Accept: "application/json" },
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The video service returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(payload?.error || `Video service failed (${response.status}).`);
  }
  return payload;
}
