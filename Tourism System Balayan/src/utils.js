// Date/time helpers shared by booking (1.1.1, 1.1.2), tracking (1.1.3) and the home page.
export const pad = (n) => String(n).padStart(2, '0');
export const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const minutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const clock = (mins) => `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`;

export const fmtTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};
export const addMinutes = (t, n) => clock(minutes(t) + n);
export const fmtDate = (s, opts) => parse(s).toLocaleDateString('en-US', opts);
export const longDate = (s) => fmtDate(s, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export const shortDate = (s) => fmtDate(s, { weekday: 'short', month: 'short', day: 'numeric' });
export const monthLabel = (key) => fmtDate(`${key}-01`, { month: 'long', year: 'numeric' });
export const when = (date, time) => `${shortDate(date)} at ${fmtTime(time)}`;

// 'YYYY-MM-DD HH:MM:SS' (from the database) -> 'Nov 23, 2026, 2:40 PM'
export const fmtStamp = (s) => {
  const [d, t] = String(s).split(/[ T]/);
  return `${fmtDate(d, { month: 'short', day: 'numeric', year: 'numeric' })}, ${fmtTime(t)}`;
};

// Today in the browser's own calendar (visitors are in the Philippines)
export const today = () => dayKey(new Date());

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// '1,2,3,4,5' -> 'Mon–Fri'; '2,4' -> 'Tue and Thu'
export function daysText(operatingDays = '') {
  const days = String(operatingDays).split(',').map(Number).filter((d) => d >= 0 && d <= 6).sort();
  if (!days.length) return 'By appointment';
  const consecutive = days.every((d, i) => i === 0 || d === days[i - 1] + 1);
  if (days.length > 2 && consecutive) return `${DAY_NAMES[days[0]]}–${DAY_NAMES[days[days.length - 1]]}`;
  const names = days.map((d) => DAY_NAMES[d]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
}

// Service schedule in plain words, from the service settings
export const hoursText = (s) => `${fmtTime(s.open_time)} to ${fmtTime(s.close_time)}`;
