import crypto from 'crypto';
import QRCode from 'qrcode';
import * as Link from '../Models/surveyLinkModel.js';
import * as Appt from '../Models/appointmentModel.js';
import { HttpError } from './appointmentService.js';

const baseUrl = () => (process.env.SURVEY_BASE_URL || 'http://localhost:5173').replace(/\/$/, '');
const apptDays = () => Number(process.env.SURVEY_LINK_DAYS) || 14;

async function getOrCreate(appointmentId, days) {
  let row = await Link.findActiveLink(appointmentId);
  if (!row) {
    const token = crypto.randomBytes(24).toString('base64url');
    await Link.insertLink(token, appointmentId, days);
    row = await Link.findByToken(token);
  }
  const link = `${baseUrl()}/survey?token=${row.token}`;
  const qr = await QRCode.toDataURL(link, { width: 400, margin: 2, errorCorrectionLevel: 'M' });
  return { link, qr, expiresAt: row.expires_at };
}

export async function linkForAppointment(reference) {
  const a = await Appt.findByReference(String(reference).trim());
  if (!a) throw new HttpError(404, "We couldn't find an appointment with that reference number.");
  if (a.status !== 'Completed')
    throw new HttpError(409, 'The survey link is only available for Completed appointments.');
  return { reference: a.reference, ...(await getOrCreate(a.id, apptDays())) };
}

export const linkForOffice = () => getOrCreate(null, 3650);

// ====== 2.1.2 Implement survey access through QR scan (Backend) ======
// 400/404 invalid | 410 expired | 410 used
const TOKEN_FORMAT = /^[A-Za-z0-9_-]{20,64}$/;

const reject = (status, reason, message) => {
  const e = new HttpError(status, message);
  e.reason = reason;
  return e;
};

async function checkToken(token) {
  const t = String(token ?? '').trim();
  if (!TOKEN_FORMAT.test(t))
    throw reject(400, 'invalid', 'This survey link is not valid. Please scan the QR code again.');

  const row = await Link.findForAccess(t);
  if (!row)
    throw reject(404, 'invalid', 'This survey link is not valid. Please scan the QR code again.');
  if (row.appointment_id != null && row.used_at)
    throw reject(410, 'used', 'This survey link has already been used. Thank you for your feedback!');
  if (Number(row.is_expired))
    throw reject(410, 'expired', 'This survey link has expired. Please ask the office for a new QR code.');
  return row;
}

// Ibinabalik ang detalye para mabuksan ang survey (service availed at date)
export async function resolveSurveyLink(token) {
  const row = await checkToken(token);
  return {
    valid: true,
    type: row.appointment_id == null ? 'office' : 'appointment',
    reference: row.reference || null,
    service: row.service_name || null,
    date: row.appointment_date || null,
    expiresAt: row.expires_at,
  };
}

// Tinatawag ng survey submission para i-consume ang link.
// Nagbabalik ng function na nagre-release ng link kung pumalya ang pag-save.
export async function consumeSurveyLink(token) {
  const row = await checkToken(token);
  if (row.appointment_id == null) return async () => {}; // office QR: reusable
  const changed = await Link.markUsed(row.token);
  if (!changed)
    throw reject(410, 'used', 'This survey link has already been used. Thank you for your feedback!');
  return async () => { await Link.releaseUsed(row.token); };
}