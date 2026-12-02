// Iisang backend para sa appointments at survey (port 3001; /api ay naka-proxy sa Vite).
export const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new Error("We couldn't reach the server. Check your connection and try again.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // hindi JSON ang sagot
  }

  if (!res.ok) {
    throw Object.assign(new Error(data?.error || data?.message || 'Request failed'), {
      status: res.status,
      errors: data?.errors,
      reason: data?.reason,
    });
  }
  if (data === null) throw new Error('The server sent an unexpected response. Please try again later.');
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// [1.1.1] Services with their schedule (for the booking form)
export const getServices = () => request('/services');
// Earliest open slot for each service (home page)
export const getOpenings = () => request('/openings');
// [1.1.2] Day availability for a month, and time slots for a day
export const getAvailability = (serviceId, month) =>
  request(`/availability?serviceId=${encodeURIComponent(serviceId)}&month=${month}`);
export const getSlots = (serviceId, date) =>
  request(`/slots?serviceId=${encodeURIComponent(serviceId)}&date=${date}`);
// [1.1.1] Submit the appointment request
export const createAppointment = (body) => request('/appointments', json('POST', body));
// [1.1.3] Track, reschedule and cancel (changes need the booking mobile number)
export const getAppointment = (reference) => request(`/appointments/${encodeURIComponent(reference.trim())}`);
export const rescheduleAppointment = (reference, body) =>
  request(`/appointments/${encodeURIComponent(reference)}/reschedule`, json('PATCH', body));
export const cancelAppointment = (reference, body) =>
  request(`/appointments/${encodeURIComponent(reference)}/cancel`, json('PATCH', body));

// 2.1.2 Survey access: reference number -> one-time token, then resolve that token
export const verifySurveyReference = (reference) => request('/survey/access/verify', json('POST', { reference }));
export const resolveSurveyLink = (token) => request(`/survey/access/${encodeURIComponent(token)}`);
// 2.2.1 Submit the CSM survey
export const submitSurvey = (body) => request('/survey', json('POST', body));
