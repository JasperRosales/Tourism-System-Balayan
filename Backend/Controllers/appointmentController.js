// Public controllers -> Services/appointmentService.js.
// Controllers: tumanggap ng request, tumawag sa Service, nagbalik ng response
import { linkForAppointment } from '../Services/surveyLinkService.js';
import * as S from '../Services/appointmentService.js';

const fail = (res, e) => {
  if (e instanceof S.HttpError) return res.status(e.status).json({ error: e.message, errors: e.errors });
  console.error(e);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
};

// [Breakdown 1.1.1] Implement appointment request submission
// Backend: service list for the booking form
export const getServices = async (_req, res) => {
  try { res.json(await S.listServices()); } catch (e) { fail(res, e); }
};
// [Breakdown 1.1.2] Implement appointment availability checking
// Backend: calendar day statuses
export const getAvailability = async (req, res) => {
  try { res.json(await S.getAvailability(req.query.serviceId, req.query.month)); } catch (e) { fail(res, e); }
};
// [Breakdown 1.1.2] Implement appointment availability checking
// Backend: slot list with capacity left
export const getSlots = async (req, res) => {
  try { res.json(await S.getSlots(req.query.serviceId, req.query.date)); } catch (e) { fail(res, e); }
};
// [Breakdown 1.1.1] Implement appointment request submission
// Backend: create request; responds 201 with the reference number
export const createAppointment = async (req, res) => {
  try { res.status(201).json(await S.createAppointment(req.body || {})); } catch (e) { fail(res, e); }
};

// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Backend: status tracking by reference number
export const getAppointment = async (req, res) => {
  try {
    const data = await S.getAppointment(req.params.reference);
    if (data.status === 'Completed') {
      try { data.survey = await linkForAppointment(data.reference); }
      catch (e) { console.error(e); }
    }
    res.json(data);
  } catch (e) { fail(res, e); }
};


// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Backend: client reschedule
export const rescheduleAppointment = async (req, res) => {
  try { res.json(await S.rescheduleAppointment(req.params.reference, req.body || {})); } catch (e) { fail(res, e); }
};
// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Backend: client cancellation
export const cancelAppointment = async (req, res) => {
  try { res.json(await S.cancelAppointment(req.params.reference, req.body || {})); } catch (e) { fail(res, e); }
};
