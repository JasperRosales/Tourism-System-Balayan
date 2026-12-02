// [Breakdown 1.1.1] Review step: shows everything once more, then submits the request
import { useState } from 'react';
import { createAppointment } from '../api.js';
import { addMinutes, fmtTime, longDate } from '../utils.js';

function Group({ title, onEdit, children }) {
  return (
    <section className="review-group">
      <div className="review-group-head">
        <h2>{title}</h2>
        <button type="button" className="text-btn" onClick={onEdit}>Edit</button>
      </div>
      <dl className="review-list">{children}</dl>
    </section>
  );
}

function Item({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function Review({ form, onEdit, onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      onDone(await createAppointment(form));
    } catch (e) {
      setError(e.errors ? Object.values(e.errors).join(' ') : e.message);
      setBusy(false);
    }
  };

  const end = addMinutes(form.time, Number(form.slotMinutes) || 60);

  return (
    <div className="booking-grid">
      <div className="booking-main review">
        <Group title="Appointment" onEdit={onEdit}>
          <Item label="Service">{form.serviceName}</Item>
          <Item label="Date">{longDate(form.date)}</Item>
          <Item label="Time">{fmtTime(form.time)} to {fmtTime(end)}</Item>
          <Item label="Visitor">{form.visitorType}</Item>
          <Item label="Purpose">{form.purpose}</Item>
        </Group>
        <Group title="Contact details" onEdit={onEdit}>
          <Item label="Name">{form.fullName}</Item>
          <Item label="Mobile">{form.mobile}</Item>
          <Item label="Email">{form.email || 'Not given'}</Item>
        </Group>

        <p className="notice">
          This sends a <strong>request</strong>. Your appointment is set once the Tourism Office confirms
          it, and you can check the status anytime with your reference number.
        </p>
        {error && <p className="notice notice-error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onEdit} disabled={busy}>Back</button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={busy}>
            {busy ? 'Sending request…' : 'Send request'}
          </button>
        </div>
      </div>

      <aside className="booking-aside">
        <div className="panel next-steps">
          <h2>What happens next</h2>
          <ol>
            <li><strong>You get a reference number.</strong> Your request starts as Pending.</li>
            <li><strong>The office reviews it.</strong> Staff confirm it or explain why they can’t.</li>
            <li><strong>You check the status.</strong> Use your reference number on Track a booking.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
