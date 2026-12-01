import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAppointmentTrends } from '../api.js';
import { BarChart, LineChart } from './SvgCharts.jsx';
import '../analyticsCharts.css';

const PRESETS = [
  { key: '7d', label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: 'month', label: 'This month' },
  { key: '3m', label: 'Last 3 months' },
  { key: 'custom', label: 'Custom' },
];

const GROUP_LABEL = { daily: 'day', weekly: 'week', monthly: 'month' };

const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (key) => new Date(`${key}T00:00:00`);

function presetRange(key) {
  const now = new Date();
  const from = new Date(now);

  if (key === '7d') from.setDate(now.getDate() - 6);
  else if (key === '30d') from.setDate(now.getDate() - 29);
  else if (key === '3m') { from.setMonth(now.getMonth() - 3); from.setDate(from.getDate() + 1); }
  else if (key === 'month') {
    return {
      from: toKey(new Date(now.getFullYear(), now.getMonth(), 1)),
      to: toKey(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
    };
  }
  return { from: toKey(from), to: toKey(now) };
}

const shortDate = (key) => parse(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const longDate = (key) => parse(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const monthLabel = (key) => parse(key).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

function formatTime(value) {
  const [h, m] = String(value).split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function TrendsSection() {
  const [preset, setPreset] = useState('30d');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latestRequest = useRef(0);

  const range = useMemo(() => {
    if (preset !== 'custom') return presetRange(preset);
    return customFrom && customTo ? { from: customFrom, to: customTo } : null;
  }, [preset, customFrom, customTo]);

  const rangeProblem =
    preset === 'custom' && !range ? 'Choose a start and end date.'
      : range && range.from > range.to ? 'The start date must not be later than the end date.'
        : '';

  const load = useCallback(async () => {
    if (!range || rangeProblem) { setLoading(false); setData(null); return; }

    const requestId = ++latestRequest.current;
    setLoading(true);
    setError('');
    try {
      const result = await getAppointmentTrends(range.from, range.to);
      if (requestId === latestRequest.current) setData(result);
    } catch (e) {
      if (requestId !== latestRequest.current) return;
      setData(null);
      setError(e.message || 'Unable to load the trend data.');
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, [range, rangeProblem]);

  useEffect(() => { load(); }, [load]);

  const trendData = useMemo(() => {
    if (!data) return [];
    return data.trend.map((b) => {
      const label = data.granularity === 'monthly' ? monthLabel(b.from) : shortDate(b.from);
      const period = b.from === b.to ? longDate(b.from) : `${shortDate(b.from)} – ${longDate(b.to)}`;
      return { label, value: b.total, tip: [period, plural(b.total, 'appointment')] };
    });
  }, [data]);

  const weekdayData = useMemo(() => (data ? data.weekdays.map((d) => ({
    label: d.short,
    value: d.total,
    highlight: data.busiest.day?.name === d.day,
    tip: [d.day, plural(d.total, 'appointment')],
  })) : []), [data]);

  const timeData = useMemo(() => (data ? data.timeSlots.map((t) => ({
    label: formatTime(t.time),
    value: t.total,
    highlight: data.busiest.timeSlot?.time === t.time,
    tip: [formatTime(t.time), plural(t.total, 'appointment')],
  })) : []), [data]);

  const maxService = data ? Math.max(1, ...data.services.map((s) => s.total)) : 1;

  return (
    <section className="trends-section" aria-labelledby="trends-title">
      <div className="trends-heading">
        <div>
          <h2 id="trends-title">Appointment trends and service demand</h2>
          <p className="sub">Appointments by scheduled date across the selected reporting period.</p>
        </div>
      </div>

      <div className="trends-controls">
        <div className="trends-presets" role="group" aria-label="Reporting period">
          {PRESETS.map((p) => (
            <button
              type="button"
              key={p.key}
              className={preset === p.key ? 'active' : ''}
              aria-pressed={preset === p.key}
              onClick={() => setPreset(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="trends-custom">
            <input type="date" aria-label="Start date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} />
            <span>to</span>
            <input type="date" aria-label="End date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} />
          </div>
        )}
      </div>

      {rangeProblem && <div className="alert" role="alert">{rangeProblem}</div>}

      {error && (
        <div className="alert" role="alert">
          {error}
          <button type="button" className="analytics-retry" onClick={load}>Try again</button>
        </div>
      )}

      {loading && !data && <div className="card analytics-state">Loading trend data...</div>}

      {data && (
        <div className={loading ? 'analytics-refreshing' : undefined}>
          <p className="analytics-range">
            <strong>{longDate(data.from)} – {longDate(data.to)}</strong> · {plural(data.total, 'appointment')} · grouped by {GROUP_LABEL[data.granularity]}
          </p>

          {data.total === 0 ? (
            <div className="card analytics-state">
              <strong>No appointments in this period.</strong>
              <p>Try a longer or different reporting period.</p>
            </div>
          ) : (
            <>
              <div className="trends-highlights">
                <div className="analytics-card tone-confirmed">
                  <small>Most requested service</small>
                  <strong className="trends-text">{data.services[0]?.name}</strong>
                  <span>{plural(data.services[0]?.total ?? 0, 'appointment')}</span>
                </div>
                <div className="analytics-card tone-completed">
                  <small>Busiest day</small>
                  <strong className="trends-text">{data.busiest.day?.name}</strong>
                  <span>{plural(data.busiest.day?.total ?? 0, 'appointment')}</span>
                </div>
                <div className="analytics-card tone-pending">
                  <small>Busiest time slot</small>
                  <strong className="trends-text">{data.busiest.timeSlot ? formatTime(data.busiest.timeSlot.time) : '—'}</strong>
                  <span>{plural(data.busiest.timeSlot?.total ?? 0, 'appointment')}</span>
                </div>
              </div>

              <div className="card chart-card">
                <h3>Appointment trend</h3>
                <LineChart data={trendData} ariaLabel={`Appointments per ${GROUP_LABEL[data.granularity]}`} />
              </div>

              <div className="card chart-card">
                <h3>Service demand</h3>
                <ul className="demand-list">
                  {data.services.map((s) => (
                    <li key={s.id} title={`${s.name}: ${plural(s.total, 'appointment')} (${s.percent}%)`}>
                      <span className="demand-name">{s.name}</span>
                      <span className="demand-track">
                        <span className="demand-fill" style={{ width: `${(s.total / maxService) * 100}%` }} />
                      </span>
                      <span className="demand-value">{s.total} · {s.percent}%</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="chart-grid-2">
                <div className="card chart-card">
                  <h3>Busiest days</h3>
                  <BarChart data={weekdayData} ariaLabel="Appointments per weekday" />
                </div>
                <div className="card chart-card">
                  <h3>Busiest time slots</h3>
                  <BarChart data={timeData} ariaLabel="Appointments per time slot" />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
