import { pad, monthLabel, today } from '../utils.js';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LABEL = { available: 'open', full: 'fully booked', closed: 'closed' };

// [Breakdown 1.1.2] Month calendar: open, fully booked and closed/holiday dates.
// `days` is null while loading.
export default function Calendar({ month, setMonth, days, value, onPick, labelledBy }) {
  const [y, m] = month.split('-').map(Number);
  const lead = new Date(y, m - 1, 1).getDay();
  const total = new Date(y, m, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const todayKey = today();
  const canGoBack = month > todayKey.slice(0, 7);

  const shift = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  };

  return (
    <div className={`calendar${days ? '' : ' is-loading'}`} aria-busy={!days}>
      <div className="cal-head">
        <button type="button" className="cal-nav" onClick={() => shift(-1)} disabled={!canGoBack} aria-label="Previous month">
          ‹
        </button>
        <strong aria-live="polite">{monthLabel(month)}</strong>
        <button type="button" className="cal-nav" onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>

      <div className="cal-grid" role="group" aria-labelledby={labelledBy}>
        {DAYS.map((d) => <span key={d} className="cal-dow" aria-hidden="true">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`blank-${i}`} aria-hidden="true" />;
          const key = `${month}-${pad(d)}`;
          const status = days?.[key] || 'closed';
          const classes = ['cal-day', `is-${status}`, value === key && 'is-picked', key === todayKey && 'is-today']
            .filter(Boolean).join(' ');
          return (
            <button
              key={key}
              type="button"
              className={classes}
              disabled={status !== 'available'}
              aria-pressed={value === key}
              aria-label={`${monthLabel(month).split(' ')[0]} ${d}, ${days ? LABEL[status] : 'loading'}`}
              onClick={() => onPick(key)}
            >
              {d}
            </button>
          );
        })}
      </div>

      <ul className="cal-legend">
        <li><i className="is-available" /> Open</li>
        <li><i className="is-picked" /> Your pick</li>
        <li><i className="is-full" /> Fully booked</li>
        <li><i className="is-closed" /> Closed</li>
      </ul>
    </div>
  );
}
