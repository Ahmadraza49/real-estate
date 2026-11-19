const BASE = import.meta.env.VITE_API_URL || "/api";

export const getToken = () => localStorage.getItem("re_token");

export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the API running?");
  }
  // A non-JSON answer (e.g. the site's own HTML page) means the API address is wrong, not that the data is empty.
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  if (!isJson) throw new Error("Cannot reach the server. Is the API running?");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
