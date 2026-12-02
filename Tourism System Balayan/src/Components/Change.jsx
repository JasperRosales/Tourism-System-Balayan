// [Breakdown 1.1.3] Reschedule or cancel. Both need the mobile number used when booking,
// so nobody else can change an appointment just by knowing its reference number.
import { useEffect, useState } from 'react';
import SlotPicker from './SlotPicker.jsx';
import Pill from './Pill.jsx';
import { cancelAppointment, getAppointment, rescheduleAppointment } from '../api.js';
import { Link } from './Link.jsx';
import { navigate } from '../router.js';
import { fmtTime, longDate, when } from '../utils.js';
import '../styles/booking.css';
import '../styles/track.css';

// Must match CANCEL_REASONS in the backend
const REASONS = ['Schedule conflict', 'No longer needed', 'Booked by mistake', 'Other'];

export default function Change({ reference }) {
  const [state, setState] = useState({ status: 'loading' });
  const [mobile, setMobile] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [pick, setPick] = useState({ date: '', time: '' });
  const [reason, setReason] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState({ reschedule: '', cancel: '' });

  useEffect(() => {
    let active = true;
    getAppointment(reference)
      .then((appt) => { if (active) setState({ status: 'ready', appt }); })
      .catch((e) => { if (active) setState({ status: 'error', error: e.message }); });
    return () => { active = false; };
  }, [reference]);

  const back = `/track?ref=${encodeURIComponent(reference)}`;
  const done = (flash) => navigate(back, { state: { flash } });

  const checkMobile = () => {
    if (/^09\d{9}$/.test(mobile)) return true;
    setMobileError('Enter the 11-digit mobile number you used when booking.');
    document.getElementById('owner-mobile')?.focus();
    return false;
  };

  const fail = (which, e) => {
    if (e.errors?.mobile) setMobileError(e.errors.mobile);
    setError((x) => ({ ...x, [which]: e.message }));
    setBusy('');
  };

  const reschedule = async () => {
    if (!checkMobile()) return;
    if (!pick.date || !pick.time) return setError((x) => ({ ...x, reschedule: 'Pick a new date and time.' }));
    setBusy('reschedule');
    setError({ reschedule: '', cancel: '' });
    try {
      await rescheduleAppointment(reference, { ...pick, reason, mobile });
      done('Your new time was sent. The office will confirm it.');
    } catch (e) { fail('reschedule', e); }
  };

  const cancel = async () => {
    if (!checkMobile()) return;
    if (!cancelReason) return setError((x) => ({ ...x, cancel: 'Choose a reason for cancelling.' }));
    if (!confirming) return setConfirming(true);
    setBusy('cancel');
    setError({ reschedule: '', cancel: '' });
    try {
      await cancelAppointment(reference, { reason: cancelReason, remarks, mobile });
      done('Your appointment is cancelled. You can book a new one anytime.');
    } catch (e) { fail('cancel', e); setConfirming(false); }
  };

  const backLink = <Link to={back} className="back-link">Back to your booking</Link>;

  if (state.status === 'loading') {
    return <div className="page track">{backLink}<div className="panel track-empty"><div className="spinner" /></div></div>;
  }
  if (state.status === 'error') {
    return <div className="page track">{backLink}<p className="notice notice-error" role="alert">{state.error}</p></div>;
  }

  const { appt } = state;

  return (
    <div className="page track change">
      {backLink}
      <div className="track-head">
        <h1>Reschedule or cancel</h1>
        <p className="lede">{appt.service}, now set for {longDate(appt.date)} at {fmtTime(appt.time)}.</p>
        <Pill status={appt.status} />
      </div>

      {!appt.canChange ? (
        <p className="notice notice-warn" role="alert">{appt.changeNotice}</p>
      ) : (
        <>
          <section className="form-block owner-check" aria-labelledby="owner-title">
            <h2 id="owner-title">First, confirm it’s you</h2>
            <div className="field">
              <label className="field-label" htmlFor="owner-mobile">Mobile number used when booking</label>
              <input id="owner-mobile" className="input" type="tel" inputMode="numeric" autoComplete="tel-national"
                placeholder="09XX XXX XXXX" value={mobile} aria-invalid={Boolean(mobileError)}
                aria-describedby={mobileError ? 'owner-mobile-error' : undefined}
                onChange={(e) => { setMobile(e.target.value.replace(/\D/g, '').slice(0, 11)); setMobileError(''); }} />
              {mobileError && <p id="owner-mobile-error" className="error-text" role="alert">{mobileError}</p>}
            </div>
          </section>

          <div className="change-grid">
            <section className="form-block" aria-labelledby="move-title">
              <h2 id="move-title">Move to another time</h2>
              <p className="hint">The office reviews the new time again before it’s confirmed.</p>
              <SlotPicker serviceId={appt.serviceId} date={pick.date} time={pick.time}
                current={{ date: appt.date, time: appt.time }} onPick={setPick} />
              <label className="field">
                <span className="field-label">Reason <small>(optional)</small></span>
                <textarea className="input" rows="3" maxLength={500} value={reason}
                  placeholder="Let the office know why you need a different time"
                  onChange={(e) => setReason(e.target.value)} />
              </label>
              {error.reschedule && <p className="notice notice-error" role="alert">{error.reschedule}</p>}
              <div className="form-actions">
                <span className="hint">{pick.date && pick.time ? `New time: ${when(pick.date, pick.time)}` : 'No new time picked yet'}</span>
                <button type="button" className="btn btn-primary" onClick={reschedule} disabled={Boolean(busy)}>
                  {busy === 'reschedule' ? 'Sending…' : 'Request this time'}
                </button>
              </div>
            </section>

            <section className="form-block cancel-block" aria-labelledby="cancel-title">
              <h2 id="cancel-title">Cancel instead</h2>
              <p className="hint">Cancelling frees your time for someone else. You can always book again.</p>
              <label className="field">
                <span className="field-label">Reason</span>
                <select className="input" value={cancelReason}
                  onChange={(e) => { setCancelReason(e.target.value); setConfirming(false); }}>
                  <option value="">Choose a reason</option>
                  {REASONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Anything else? <small>(optional)</small></span>
                <textarea className="input" rows="3" maxLength={500} value={remarks}
                  onChange={(e) => setRemarks(e.target.value)} />
              </label>
              {error.cancel && <p className="notice notice-error" role="alert">{error.cancel}</p>}
              {confirming && <p className="notice notice-warn" role="alert">This can’t be undone. Cancel the appointment?</p>}
              <button type="button" className="btn btn-danger btn-block" onClick={cancel} disabled={Boolean(busy)}>
                {busy === 'cancel' ? 'Cancelling…' : confirming ? 'Yes, cancel it' : 'Cancel appointment'}
              </button>
              {confirming && (
                <button type="button" className="text-btn" onClick={() => setConfirming(false)}>Keep my appointment</button>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
