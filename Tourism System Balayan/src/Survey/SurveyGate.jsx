// Survey gate: the visitor enters a Completed appointment's reference number (or the office's
// walk-in number) and gets a one-time survey token.
import { useState } from 'react';
import { verifySurveyReference } from '../api.js';
import '../styles/survey.css';

export default function SurveyGate({ onVerified }) {
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const value = reference.trim();
    if (!value) return setError('Enter your reference number.');
    setBusy(true);
    setError('');
    try {
      const data = await verifySurveyReference(value);
      if (!data.token) throw new Error('We couldn’t check that number. Please try again.');
      onVerified(data.token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page survey-page survey-gate">
      <div className="survey-gate-copy">
        <h1>Rate your visit</h1>
        <p className="lede">
          Five minutes of your time helps the Tourism Office serve every visitor better. This is the
          government’s Client Satisfaction Measurement (CSM) survey.
        </p>
        <ul className="survey-facts">
          <li>Questions about you are optional, and your answers are kept confidential.</li>
          <li>Each reference number can be used for one survey.</li>
          <li>The survey opens once the office has marked your appointment as completed.</li>
        </ul>
      </div>

      <form className="panel gate-form" onSubmit={submit} noValidate>
        <h2>Start with your reference number</h2>
        <div className="field">
          <label className="field-label" htmlFor="survey-ref">Reference number</label>
          <input
            id="survey-ref"
            className="input gate-input"
            value={reference}
            onChange={(e) => { setReference(e.target.value); setError(''); }}
            placeholder="TOB-2026-K7QX4M"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck="false"
            maxLength={40}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'survey-ref-error' : 'survey-ref-hint'}
          />
          {error && <p id="survey-ref-error" className="error-text" role="alert">{error}</p>}
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Checking…' : 'Start the survey'}
        </button>
        <p id="survey-ref-hint" className="hint">
          Came in without an appointment? Ask the staff at the desk for the walk-in number.
        </p>
      </form>
    </div>
  );
}
