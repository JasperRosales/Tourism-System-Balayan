import * as S from '../Services/analyticsService.js';

const fail = (res, e) => {
  if (e.status) return res.status(e.status).json({ message: e.message, errors: e.errors });
  console.error(e);
  res.status(500).json({ message: 'Unable to calculate the appointment summary.' });
};


export const getAppointmentSummary = async (req, res) => {
  try {
    res.json(await S.getAppointmentSummary(req.query.date));
  } catch (e) {
    fail(res, e);
  }
};

export const getAppointmentTrends = async (req, res) => {
  try {
    res.json(await S.getAppointmentTrends(req.query.from, req.query.to));
  } catch (e) {
    fail(res, e);
  }
};
