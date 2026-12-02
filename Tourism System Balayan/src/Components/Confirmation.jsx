// [Breakdown 1.1.1] Confirmation: the reference number as a claim stub, with a copy button
import { useState } from 'react';
import { Link } from './Link.jsx';
import { fmtTime, longDate } from '../utils.js';

export default function Confirmation({ form, result, onNew }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false); // clipboard blocked: the number is still on screen to write down
    }
  };

  return (
    <div className="confirmation">
      <h1>Request sent</h1>
      <p className="lede">
        The Tourism Office will review your request. Save your reference number: you’ll need it, with
        your mobile number, to check the status, reschedule or cancel.
      </p>

      <div className="stub confirm-stub">
        <div className="stub-main">
          <p className="stub-label">Reference number</p>
          <p className="stub-ref">{result.reference}</p>
          <div className="confirm-meta">
            <span className="pill pending">Pending review</span>
            <button type="button" className="text-btn" onClick={copy} aria-live="polite">
              {copied ? 'Copied' : 'Copy number'}
            </button>
          </div>
        </div>
        <div className="stub-foot">
          <dl className="summary-list">
            <div><dt>Service</dt><dd>{form.serviceName}</dd></div>
            <div><dt>When</dt><dd>{longDate(form.date)}, {fmtTime(form.time)}</dd></div>
            <div><dt>Name</dt><dd>{form.fullName}</dd></div>
          </dl>
        </div>
      </div>

      <p className="notice">
        Please bring a valid ID and any documents your service needs. A screenshot of this page works
        as your reminder.
      </p>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onNew}>Book another</button>
        <Link to={`/track?ref=${encodeURIComponent(result.reference)}`} className="btn btn-primary">
          Track this request
        </Link>
      </div>
    </div>
  );
}
