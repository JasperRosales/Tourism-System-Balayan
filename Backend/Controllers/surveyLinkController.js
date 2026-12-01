import * as S from '../Services/surveyLinkService.js';

const fail = (res, e) => {
  if (!e.status) console.error(e);
  res.status(e.status || 500).json({ message: e.status ? e.message : 'Something went wrong.' });
};

export const forAppointment = async (req, res) => {
  try { res.json(await S.linkForAppointment(req.params.reference)); } catch (e) { fail(res, e); }
};

export const forOffice = async (_req, res) => {
  try { res.json(await S.linkForOffice()); } catch (e) { fail(res, e); }
};