import * as M from '../Models/analyticsModel.js';
import { HttpError } from './appointmentService.js';


export const SUMMARY_STATUSES = [
  'Pending', 'Confirmed', 'Declined', 'Cancelled', 'Completed', 'No-show', 'Rescheduled',
];

const pad = (n) => String(n).padStart(2, '0');
const toIso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function parseDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  const real = date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
  return real ? date : null;
}

export function getRanges(dateStr) {
  const date = parseDate(dateStr);
  if (!date) throw new HttpError(400, 'Invalid date. Use the format YYYY-MM-DD.');

  const weekStart = new Date(date);
  weekStart.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7)); // Lunes
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6); // Linggo

  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();

  return {
    daily: { from: toIso(date), to: toIso(date) },
    weekly: { from: toIso(weekStart), to: toIso(weekEnd) },
    monthly: { from: toIso(new Date(Date.UTC(y, m, 1))), to: toIso(new Date(Date.UTC(y, m + 1, 0))) },
  };
}

export function buildPeriod(range, rows) {
  const counts = Object.fromEntries(SUMMARY_STATUSES.map((s) => [s, 0]));
  for (const row of rows) {
    if (row.status in counts) counts[row.status] += Number(row.c);
  }
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return { from: range.from, to: range.to, total, counts };
}

export async function getAppointmentSummary(dateInput) {
  const date = dateInput || todayStr();
  const ranges = getRanges(date);

  const [daily, weekly, monthly] = await Promise.all(
    ['daily', 'weekly', 'monthly'].map((key) => M.countByStatus(ranges[key].from, ranges[key].to))
  );

  return {
    date,
    statuses: SUMMARY_STATUSES,
    periods: {
      daily: buildPeriod(ranges.daily, daily),
      weekly: buildPeriod(ranges.weekly, weekly),
      monthly: buildPeriod(ranges.monthly, monthly),
    },
  };
}
