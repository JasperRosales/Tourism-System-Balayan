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

// 2.1.2 Public: resolve ang scanned QR link (walang login)
export const resolve = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    res.json(await S.resolveSurveyLink(req.params.token));
  } catch (e) {
    if (!e.status) console.error(e);
    res.status(e.status || 500).json({
      valid: false,
      reason: e.reason || 'error',
      message: e.status ? e.message : 'Something went wrong.',
    });
  }
};