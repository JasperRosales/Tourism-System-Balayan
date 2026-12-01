// Iisang backend na ito para sa appointments, admin, at survey (port 3001)
export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// 2.1.2 Survey access through QR scan (Frontend)
export async function resolveSurveyLink(token) {
  let res;
  try {
    res = await fetch(`${API_BASE}/survey/access/${encodeURIComponent(token)}`);
  } catch {
    throw Object.assign(new Error("We couldn't reach the server."), { reason: "network" });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.message || "This survey link is not valid."), { reason: data.reason || "invalid" });
  }
  return data;
}
