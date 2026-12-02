// Iisang backend na ito para sa appointments, admin, at survey (port 3001)
export const API_BASE = import.meta.env.VITE_API_URL || "/api";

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

// Reference number gate: nagbabalik ng token kapag Completed ang appointment (o walk-in reference)
export async function verifySurveyReference(reference) {
  let res;
  try {
    res = await fetch(`${API_BASE}/survey/access/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    });
  } catch {
    throw Object.assign(new Error("We couldn't reach the server. Please check your connection and try again."), { reason: "network" });
  }
  const data = await res.json().catch(() => ({}));
    if (!res.ok) {
    throw Object.assign(new Error(data.message || "Something went wrong. Please try again."), { reason: data.reason || "invalid" });
  }
  if (!data.token) {
    throw Object.assign(new Error("We couldn't verify your reference number. Please try again."), { reason: "error" });
  }
  return data;
}