import { useState } from "react";
import { verifySurveyReference } from "./api.js";
import { Shell } from "./SurveyLanding.jsx";

// Hinihingi ang reference number ng appointment (Completed) o ang walk-in reference bago ang survey.
export default function SurveyGate({ onVerified, onBack }) {
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const value = reference.trim();
    if (!value) {
      setError("Please enter your reference number.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await verifySurveyReference(value);
      onVerified(data.token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="landing-card">
        <h1>Before we begin</h1>
        <p>
          Please enter the reference number of your appointment to answer our survey.
          The survey is available once your appointment has been marked as Completed.
        </p>

        <form className="gate-form" onSubmit={submit} noValidate>
          <label htmlFor="survey-ref">Reference number</label>
          <input
            id="survey-ref"
            type="text"
            value={reference}
            onChange={(e) => { setReference(e.target.value); setError(""); }}
            placeholder="e.g. TOB-2026-0001"
            autoComplete="off"
            autoCapitalize="characters"
            maxLength={40}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "survey-ref-error" : undefined}
          />
          {error && <p id="survey-ref-error" className="gate-error" role="alert">{error}</p>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Checking…" : "Continue"}
          </button>
          {onBack && (
            <button type="button" className="btn btn-light" onClick={onBack} disabled={busy}>
              Back to home
            </button>
          )}
        </form>

        <p className="confidential">
          <strong>Walk-in visitor?</strong> Ask the Tourism Office staff for the walk-in reference number.
        </p>
      </div>
    </Shell>
  );
}