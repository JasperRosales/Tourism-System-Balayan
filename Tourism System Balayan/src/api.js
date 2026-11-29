const API = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request(path, options) {
  const res = await fetch(`${API}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { errors: data.errors });
  return data;
}
// [Breakdown 1.1.1] Implement appointment request submission
// Frontend: load services for the form
export const getServices = () => request('/services');
// [Breakdown 1.1.2] Implement appointment availability checking
// Frontend: load day availability for a service and month
export const getAvailability = (serviceId, month) => request(`/availability?serviceId=${serviceId}&month=${month}`);
// [Breakdown 1.1.2] Implement appointment availability checking
// Frontend: load time slots for a service and date
export const getSlots = (serviceId, date) => request(`/slots?serviceId=${serviceId}&date=${date}`);
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Frontend: track by reference number
export const getAppointment = (reference) => request(`/appointments/${encodeURIComponent(reference.trim())}`);
// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Frontend: reschedule request
export const rescheduleAppointment = (reference, body) => request(`/appointments/${encodeURIComponent(reference)}/reschedule`, json('PATCH', body));
// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Frontend: cancel request
export const cancelAppointment = (reference, body) => request(`/appointments/${encodeURIComponent(reference)}/cancel`, json('PATCH', body));
// [Breakdown 1.1.1] Implement appointment request submission
// Frontend: submit the appointment request
export const createAppointment = (body) =>
  request('/appointments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
