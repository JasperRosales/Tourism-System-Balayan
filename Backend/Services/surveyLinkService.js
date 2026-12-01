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