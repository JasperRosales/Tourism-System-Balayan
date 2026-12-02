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

// ====== Survey gate: reference number bago makasagot ======
// Limitahan ang maling subok bawat IP (para hindi mahulaan ang mga reference number).
const FAIL_WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 10;
const fails = new Map(); // ip -> { count, resetAt }

const clientIp = (req) =>
  String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.ip || 'unknown';

const isBlocked = (ip) => {
  const now = Date.now();
  for (const [key, v] of fails) if (v.resetAt <= now) fails.delete(key);
  const v = fails.get(ip);
  return Boolean(v && v.count >= MAX_FAILS);
};

const addFail = (ip) => {
  const v = fails.get(ip);
  if (v && v.resetAt > Date.now()) v.count += 1;
  else fails.set(ip, { count: 1, resetAt: Date.now() + FAIL_WINDOW_MS });
};

export const verify = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const ip = clientIp(req);
  if (isBlocked(ip)) {
    return res.status(429).json({
      valid: false,
      reason: 'rate_limited',
      message: 'Too many attempts. Please wait a few minutes and try again.',
    });
  }
  try {
    res.json(await S.verifyReference(req.body?.reference));
  } catch (e) {
    if (!e.status) {
      console.error(e);
    } else if (e.status !== 410) {
      addFail(ip);
    }
    res.status(e.status || 500).json({
      valid: false,
      reason: e.reason || 'error',
      message: e.status ? e.message : 'Something went wrong.',
    });
  }
};