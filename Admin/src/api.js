const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const KEY = 'tourism_admin_session';

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Frontend: stores the login token and personnel info in the browser (localStorage)
export const session = {
  get() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
  },
  set(value) {
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* ignore */ }
  },
  clear() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  },
};

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Frontend: attaches the Bearer token to every admin API call; surfaces errors
export async function request(path, { method = 'GET', body } = {}) {
  const s = session.get();
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(s?.token ? { Authorization: `Bearer ${s.token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error('Cannot reach the server. Please check that the backend is running.');
    err.network = true;
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong.');
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }
  return data;
}

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Frontend: login call
export const adminLogin = (username, password) =>
  request('/admin/login', { method: 'POST', body: { username, password } });

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Frontend: verify saved session with the server
export const adminMe = () => request('/admin/me');

// ================= APPOINTMENT MANAGEMENT =================

// [Breakdown 1.2.2] Implement appointment review, approval, and confirmation
// Frontend: load requests (status/date filters)
// [Breakdown 1.2.3] Implement appointment schedule monitoring
// Frontend: also feeds the schedule views
export const getAppointments = (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.status) {
    params.set('status', filters.status);
  }

  if (filters.date) {
    params.set('date', filters.date);
  }

  const query = params.toString();

  return request(
    `/admin/appointments${query ? `?${query}` : ''}`
  );
};

// [Breakdown 1.2.2] Implement appointment review, approval, and confirmation
// Frontend: confirm
// Confirm appointment
export const confirmAppointment = (reference) =>
  request(
    `/admin/appointments/${encodeURIComponent(reference)}/confirm`,
    { method: 'PATCH' }
  );

// [Breakdown 1.2.2] Implement appointment review, approval, and confirmation
// Frontend: decline with remarks
// TODO [Breakdown 1.2.2]: add a rescheduleAppointment(reference, {date, time, remarks}) call once the backend endpoint exists.
// Decline appointment
export const declineAppointment = (reference, remarks) =>
  request(
    `/admin/appointments/${encodeURIComponent(reference)}/decline`,
    {
      method: 'PATCH',
      body: { remarks },
    }
  );

// SERVICES
  // [Breakdown 1.2.3] Implement appointment schedule monitoring
  // Frontend: mark Completed / No-show
  // Update appointment outcome
export const updateAppointmentOutcome = (reference, outcome) =>
  request(
    `/admin/appointments/${encodeURIComponent(reference)}/outcome`,
    {
      method: 'PATCH',
      body: { outcome },
    }
  );

  // [Breakdown 1.2.1] Implement service and availability setup
  // Frontend: service and availability setup calls
  // SERVICES
export const getServices = () => request('/admin/services');

export const createService = (data) =>
  request('/admin/services', { method: 'POST', body: data });

export const updateService = (id, data) =>
  request(`/admin/services/${id}`, { method: 'PUT', body: data });

export const changeServiceStatus = (id, active) =>
  request(`/admin/services/${id}/status`, {
    method: 'PATCH',
    body: { active },
  });

// [Breakdown 1.2.1] Implement service and availability setup
// Frontend: blocked date calls
// BLOCKED DATES
export const getBlockedDates = (serviceId = '') => {
  const query = serviceId
    ? `?serviceId=${encodeURIComponent(serviceId)}`
    : '';
  return request(`/admin/blocked-dates${query}`);
};

export const createBlockedDate = (data) =>
  request('/admin/blocked-dates', { method: 'POST', body: data });

export const deleteBlockedDate = (id) =>
  request(`/admin/blocked-dates/${id}`, { method: 'DELETE' });

// ================= SURVEY QR (2.1.1) =================
export const getSurveyLinkOffice = () => request('/admin/survey-links/office');

export const getSurveyLinkForAppointment = (reference) =>
  request(`/admin/survey-links/appointments/${encodeURIComponent(reference)}`);

// ================= ANALYTICS =================
export const getAppointmentSummary = (date) =>
  request(`/admin/analytics/appointment-summary${date ? `?date=${encodeURIComponent(date)}` : ''}`);

export const getAppointmentTrends = (from, to) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const query = params.toString();
  return request(`/admin/analytics/appointment-trends${query ? `?${query}` : ''}`);
};

export const getSurveySummary = (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.service) params.set('service', filters.service);
  const query = params.toString();
  return request(`/admin/analytics/survey-summary${query ? `?${query}` : ''}`);
};
