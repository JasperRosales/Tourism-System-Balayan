// 2.2.1 Survey form and response submission
import { useEffect, useState } from 'react';
import { CLIENT_TYPES, SEX, CC2, CC3, SQD, EMPTY_FORM } from './surveyData.js';
import { CharterSection, Choice, FieldError, RatingsSection } from './SurveyQuestions.jsx';
import { getServices, submitSurvey } from '../api.js';
import { today } from '../utils.js';

const CC2_NA = CC2[4]; // "5. N/A"
const CC3_NA = CC3[3]; // "4. N/A"

// Same rules as the backend (Services/surveyValidation.js)
function validate(form, ratings) {
  const e = {};
  if (!form.clientType) e.clientType = 'Choose your client type.';
  if (!form.service.trim()) e.service = 'Choose the service you availed.';
  if (form.date && form.date > today()) e.date = 'The date can’t be in the future.';
  if (form.age !== '') {
    const n = Number(form.age);
    if (!Number.isInteger(n) || n < 0 || n > 120) e.age = 'Enter a whole number from 0 to 120.';
  }
  if (form.region.length > 100) e.region = 'Keep this under 100 characters.';
  if (!form.cc1) e.cc1 = 'Answer CC1.';
  else if (!form.cc1.startsWith('4.')) {
    if (!form.cc2) e.cc2 = 'Answer CC2.';
    if (!form.cc3) e.cc3 = 'Answer CC3.';
  }
  SQD.forEach((_, i) => {
    if (ratings[`SQD${i}`] === undefined) e[`SQD${i}`] = 'Choose an answer.';
  });
  return e;
}

export default function SurveyForm({ token, initial = {}, onSubmitted }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initial });
  const [ratings, setRatings] = useState({});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [services, setServices] = useState(null);

  useEffect(() => {
    let active = true;
    getServices()
      .then((list) => { if (active) setServices(list); })
      .catch(() => { if (active) setServices([]); });
    return () => { active = false; };
  }, []);

  const clearError = (...keys) => setErrors((er) => {
    if (!keys.some((k) => er[k])) return er;
    const next = { ...er };
    keys.forEach((k) => delete next[k]);
    return next;
  });

  const set = (key, value) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      // CC2 and CC3 become N/A when CC1 option 4 is chosen
      if (key === 'cc1' && value.startsWith('4.')) {
        next.cc2 = CC2_NA;
        next.cc3 = CC3_NA;
      }
      return next;
    });
    clearError(key, ...(key === 'cc1' ? ['cc2', 'cc3'] : []));
  };

  const setRating = (id, col) => {
    setRatings((r) => ({ ...r, [id]: col }));
    clearError(id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = validate(form, ratings);
    setErrors(found);
    if (Object.keys(found).length) {
      window.requestAnimationFrame(() =>
        document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    setSubmitting(true);
    try {
      await submitSurvey({ ...form, ratings, token });
      onSubmitted?.();
    } catch (err) {
      setServerError(err.message || 'Your answers couldn’t be sent. Please try again.');
      setSubmitting(false);
    }
  };

  const input = (key) => ({
    id: key,
    className: 'input',
    value: form[key],
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
    onChange: (e) => set(key, e.target.value),
  });

  const serviceNames = services ? services.map((s) => s.name) : [];
  if (form.service && !serviceNames.includes(form.service)) serviceNames.unshift(form.service);

  return (
    <form className="survey-form" onSubmit={handleSubmit} noValidate>
      <section className="form-block" aria-labelledby="client-title">
        <h2 id="client-title">About you and your visit</h2>
        <p className="hint">Only client type and service are required. Leave the rest blank if you prefer.</p>

        <fieldset className="question" data-invalid={Boolean(errors.clientType)}>
          <legend className="field-label">Client type</legend>
          <div className="choice-row">
            {CLIENT_TYPES.map((t) => (
              <Choice key={t} name="clientType" label={t} checked={form.clientType === t} onChange={() => set('clientType', t)} />
            ))}
          </div>
          <FieldError id="clientType-error" message={errors.clientType} />
        </fieldset>

        <div className="field" data-invalid={Boolean(errors.service)}>
          <label className="field-label" htmlFor="service">Service you availed</label>
          <select {...input('service')} disabled={!services}>
            <option value="">{services ? 'Choose a service' : 'Loading services…'}</option>
            {serviceNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <FieldError id="service-error" message={errors.service} />
        </div>

        <div className="survey-grid">
          <div className="field" data-invalid={Boolean(errors.date)}>
            <label className="field-label" htmlFor="date">Date of visit <small>(optional)</small></label>
            <input type="date" max={today()} {...input('date')} />
            <FieldError id="date-error" message={errors.date} />
          </div>
          <fieldset className="question">
            <legend className="field-label">Sex <small>(optional)</small></legend>
            <div className="choice-row">
              {SEX.map((s) => <Choice key={s} name="sex" label={s} checked={form.sex === s} onChange={() => set('sex', s)} />)}
            </div>
          </fieldset>
          <div className="field" data-invalid={Boolean(errors.age)}>
            <label className="field-label" htmlFor="age">Age <small>(optional)</small></label>
            <input type="number" min="0" max="120" step="1" inputMode="numeric" {...input('age')} />
            <FieldError id="age-error" message={errors.age} />
          </div>
          <div className="field" data-invalid={Boolean(errors.region)}>
            <label className="field-label" htmlFor="region">Region of residence <small>(optional)</small></label>
            <input maxLength={100} placeholder="For example: Region IV-A" {...input('region')} />
            <FieldError id="region-error" message={errors.region} />
          </div>
        </div>
      </section>

      <CharterSection form={form} set={set} errors={errors} />
      <RatingsSection ratings={ratings} setRating={setRating} errors={errors} />

      <section className="form-block" aria-labelledby="ideas-title">
        <h2 id="ideas-title">Anything we could do better?</h2>
        <label className="visually-hidden" htmlFor="suggestions">Suggestions</label>
        <textarea rows={4} maxLength={1000} placeholder="Your suggestions (optional)" {...input('suggestions')} />
        <p className="hint">{form.suggestions.length} / 1000</p>
      </section>

      {serverError && <p className="notice notice-error" role="alert">{serverError}</p>}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send my answers'}
        </button>
      </div>
    </form>
  );
}
