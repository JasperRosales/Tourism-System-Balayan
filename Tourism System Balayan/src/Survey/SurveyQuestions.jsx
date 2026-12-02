// Citizen's Charter (CC1-CC3) and service quality ratings (SQD0-SQD8) of the CSM form
import { CC1, CC2, CC3, SCALE, SQD } from './surveyData.js';

export function FieldError({ id, message }) {
  return message ? <p id={id} className="error-text" role="alert">{message}</p> : null;
}

export function Choice({ name, label, checked, onChange, disabled = false }) {
  return (
    <label className={`choice${checked ? ' is-picked' : ''}${disabled ? ' is-disabled' : ''}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} disabled={disabled} />
      <span>{label}</span>
    </label>
  );
}

function Question({ id, code, text, error, children }) {
  return (
    <fieldset className="question" data-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}>
      <legend><span className="question-code">{code}</span> {text}</legend>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </fieldset>
  );
}

export function CharterSection({ form, set, errors }) {
  const naLocked = form.cc1.startsWith('4.');
  return (
    <section className="form-block" aria-labelledby="cc-title">
      <h2 id="cc-title">Citizen’s Charter</h2>
      <p className="hint">
        The Citizen’s Charter is the official notice that lists an office’s services, requirements,
        fees and processing times.
      </p>

      <Question id="cc1" code="CC1" text="Which best describes your awareness of a Citizen’s Charter?" error={errors.cc1}>
        <div className="choice-stack">
          {CC1.map((o) => <Choice key={o} name="cc1" label={o} checked={form.cc1 === o} onChange={() => set('cc1', o)} />)}
        </div>
        <p className="hint">If you choose 4, CC2 and CC3 are set to N/A for you.</p>
      </Question>

      <Question id="cc2" code="CC2" text="If aware of the CC (answered 1–3 in CC1), was this office’s CC…" error={errors.cc2}>
        <div className="choice-row">
          {CC2.map((o) => (
            <Choice key={o} name="cc2" label={o} checked={form.cc2 === o} disabled={naLocked} onChange={() => set('cc2', o)} />
          ))}
        </div>
      </Question>

      <Question id="cc3" code="CC3" text="If aware of the CC (answered 1–3 in CC1), how much did it help your transaction?" error={errors.cc3}>
        <div className="choice-row">
          {CC3.map((o) => (
            <Choice key={o} name="cc3" label={o} checked={form.cc3 === o} disabled={naLocked} onChange={() => set('cc3', o)} />
          ))}
        </div>
      </Question>
    </section>
  );
}

// One set of radio buttons for every screen size: a grid with column headings on wide
// screens, and labelled chips under each statement on phones.
export function RatingsSection({ ratings, setRating, errors }) {
  // 'N/A Not Applicable' reads as a stutter, so the last option is just 'N/A'
  const labels = SCALE.map((s) => (s[0] === 'N/A' ? 'N/A' : s.join(' ')));
  return (
    <section className="form-block" aria-labelledby="sqd-title">
      <h2 id="sqd-title">How was the service?</h2>
      <p className="hint">Choose one answer for each statement. Pick N/A if it doesn’t apply to you.</p>

      <div className="sqd">
        <div className="sqd-head" aria-hidden="true">
          <span />
          {labels.map((l) => <span key={l}>{l}</span>)}
        </div>
        {SQD.map((text, i) => {
          const id = `SQD${i}`;
          return (
            <fieldset key={id} className="sqd-row" data-invalid={Boolean(errors[id])}
              aria-describedby={errors[id] ? `${id}-error` : undefined}>
              <legend className="sqd-text"><span className="question-code">{id}</span> {text}</legend>
              {labels.map((label, col) => (
                <label key={label} className={`sqd-opt${ratings[id] === col ? ' is-picked' : ''}`}>
                  <input type="radio" name={id} checked={ratings[id] === col} onChange={() => setRating(id, col)} />
                  <span className="sqd-opt-text">{label}</span>
                </label>
              ))}
              <FieldError id={`${id}-error`} message={errors[id]} />
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
