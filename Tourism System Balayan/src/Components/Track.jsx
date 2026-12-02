// [Breakdown 1.1.3] Track a booking by reference number: status, office remarks and full history.
// The reference lives in the URL (/track?ref=...), so the page can be bookmarked or shared.
import { useEffect, useState } from 'react';
import { getAppointment } from '../api.js';
import { Link } from './Link.jsx';
import { navigate } from '../router.js';
import Pill from './Pill.jsx';
import { fmtStamp, fmtTime, longDate } from '../utils.js';
import '../styles/track.css';

const STATUS_HELP = [
  ['Pending', 'Waiting for the office to review it.'],
  ['Confirmed', 'Your time is reserved. See you there.'],
  ['Rescheduled', 'Your new time is waiting for the office to confirm.'],
  ['Declined', 'The office couldn’t accept it. Read their remarks.'],
  ['Cancelled', 'Cancelled by you or the office.'],
  ['Completed', 'Your visit is done. Thank you!'],
  ['No-show', 'The office marked that you didn’t arrive.'],
];

// Resolves to the next page state (never rejects)
const load = (ref) =>
  getAppointment(ref)
    .then((a) => ({ status: 'found', appt: { ...a, history: a.history || [] } }))
    .catch((e) => ({ status: 'error', error: e.message }));

function Result({ appt }) {
  return (
    <div className="track-result">
      <section className="stub track-stub" aria-labelledby="track-ref">
        <div className="stub-main">
          <div className="track-stub-top">
            <div>
              <p className="stub-label">Reference number</p>
              <p className="stub-ref" id="track-ref">{appt.reference}</p>
            </div>
            <Pill status={appt.status} />
          </div>
          <dl className="track-facts">
            <div><dt>Service</dt><dd>{appt.service}</dd></div>
            <div><dt>When</dt><dd>{longDate(appt.date)}, {fmtTime(appt.time)}</dd></div>
            <div><dt>Name</dt><dd>{appt.fullName}</dd></div>
            <div><dt>Visitor</dt><dd>{appt.visitorType}</dd></div>
          </dl>
          {appt.officeRemarks && (
            <div className="office-remarks" role="note">
              <strong>From the Tourism Office</strong>
              <p>{appt.officeRemarks}</p>
            </div>
          )}
        </div>
        <div className="stub-foot track-actions">
          {appt.status === 'Completed' ? (
            <Link to="/survey" className="btn btn-sun">Rate your visit</Link>
          ) : appt.canChange ? (
            <Link to={`/track/change?ref=${encodeURIComponent(appt.reference)}`} className="btn btn-primary">
              Reschedule or cancel
            </Link>
          ) : null}
          <p className="hint">{appt.changeNotice}</p>
        </div>
      </section>

      <section className="panel" aria-labelledby="history-title">
        <h2 id="history-title">History</h2>
        <ol className="timeline">
          {appt.history.map((h, i) => (
            <li key={i} className={`timeline-item is-${h.status.toLowerCase()}`}>
              <p className="timeline-title">{h.title}</p>
              <p className="hint">{fmtStamp(h.at)}, by {h.actor === 'Client' ? 'you' : h.actor}</p>
              {h.remarks && <p className="timeline-remarks">{h.remarks}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export default function Track({ initialRef, flash }) {
  const [input, setInput] = useState(initialRef);
  const [state, setState] = useState(() => ({ status: initialRef ? 'loading' : 'idle' }));

  useEffect(() => {
    if (!initialRef) return undefined;
    let active = true;
    load(initialRef).then((next) => { if (active) setState(next); });
    return () => { active = false; };
  }, [initialRef]);

  const submit = (e) => {
    e.preventDefault();
    const ref = input.trim().toUpperCase();
    if (!ref) return setState({ status: 'error', error: 'Enter your reference number.' });
    if (ref !== initialRef) return navigate(`/track?ref=${encodeURIComponent(ref)}`);
    setState({ status: 'loading' });
    load(ref).then(setState); // same number again: just refresh
  };

  return (
    <div className="page track">
      <div className="track-head">
        <h1>Track a booking</h1>
        <p className="lede">Enter the reference number you got when you sent your request.</p>
      </div>

      <form className="track-search" onSubmit={submit} role="search">
        <label className="visually-hidden" htmlFor="ref-input">Reference number</label>
        <input
          id="ref-input"
          className="input"
          placeholder="TOB-2026-K7QX4M"
          value={input}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn btn-primary" disabled={state.status === 'loading'}>
          {state.status === 'loading' ? 'Looking…' : 'Find my booking'}
        </button>
      </form>

      {flash && state.status !== 'error' && <p className="notice notice-success" role="status">{flash}</p>}
      {state.status === 'error' && <p className="notice notice-error" role="alert">{state.error}</p>}

      <div className="track-grid">
        <div>
          {state.status === 'loading' && <div className="panel track-empty" role="status"><div className="spinner" /></div>}
          {state.status === 'idle' && (
            <div className="panel track-empty">
              <p>Your booking will show up here, with every update from the office.</p>
            </div>
          )}
          {state.status === 'found' && <Result appt={state.appt} />}
        </div>

        <aside className="panel status-guide" aria-labelledby="guide-title">
          <h2 id="guide-title">What the status means</h2>
          <dl>
            {STATUS_HELP.map(([s, d]) => (
              <div key={s}>
                <dt><Pill status={s} /></dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}
