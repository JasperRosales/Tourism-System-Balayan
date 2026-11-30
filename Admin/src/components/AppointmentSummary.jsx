const PERIOD_LABEL = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };
const PERIOD_NOUN = { daily: 'day', weekly: 'week', monthly: 'month' };

const parse = (key) => new Date(`${key}T00:00:00`);


function describePeriod(period, range) {
  const from = parse(range.from);
  const to = parse(range.to);

  if (period === 'daily') {
    return from.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });
  }

  if (period === 'weekly') {
    const start = from.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const end = to.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${start} – ${end}`;
  }

  return from.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const toneOf = (status) => status.toLowerCase().replace(/[^a-z]/g, ''); // "No-show" -> "noshow"

export default function AppointmentSummary({ summary, period }) {
  const current = summary.periods[period];
  const keys = Object.keys(PERIOD_LABEL);

  return (
    <>
      <p className="analytics-range">
        <strong>{PERIOD_LABEL[period]}</strong> · {describePeriod(period, current)}
      </p>

      {current.total === 0 ? (
        <div className="card analytics-state">
          <strong>No appointments for this {PERIOD_NOUN[period]}.</strong>
          <p>Try another date or switch to a different period.</p>
        </div>
      ) : (
        <div className="analytics-cards">
          <div className="analytics-card analytics-card-total">
            <small>Total appointments</small>
            <strong>{current.total}</strong>
          </div>

          {summary.statuses.map((status) => (
            <div className={`analytics-card tone-${toneOf(status)}`} key={status}>
              <small>{status}</small>
              <strong>{current.counts[status] ?? 0}</strong>
            </div>
          ))}
        </div>
      )}

      <div className="card analytics-table-card">
        <h2>Daily, weekly and monthly totals</h2>

        <div className="analytics-table-wrap">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Status</th>
                {keys.map((key) => (
                  <th key={key} className={key === period ? 'current' : ''}>
                    {PERIOD_LABEL[key]}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {summary.statuses.map((status) => (
                <tr key={status}>
                  <td>
                    <span className={`analytics-dot tone-${toneOf(status)}`} />
                    {status}
                  </td>
                  {keys.map((key) => (
                    <td key={key} className={key === period ? 'current' : ''}>
                      {summary.periods[key].counts[status] ?? 0}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <th>Total</th>
                {keys.map((key) => (
                  <th key={key} className={key === period ? 'current' : ''}>
                    {summary.periods[key].total}
                  </th>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>

        <small className="analytics-note">
          Appointments are counted by their scheduled date and current status. Weeks run Monday to Sunday.
        </small>
      </div>
    </>
  );
}
