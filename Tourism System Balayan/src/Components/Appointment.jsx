// [Breakdown 1.1.1] Booking form: visitor type, service, date/time, purpose and contact details,
// with inline validation (the server validates again).
// [Breakdown 1.1.2] The schedule line and the picker come from the chosen service's own settings.
import { useEffect, useState } from 'react';
import SlotPicker from './SlotPicker.jsx';
import { getServices } from '../api.js';
import { daysText, fmtTime, hoursText, shortDate } from '../utils.js';

const TYPES = [
  ['Citizen', 'Personal and public services'],
  ['Student', 'School and education visits'],
  ['Government', 'Official government business'],
  ['Business', 'Business and establishment matters'],
];

function Err({ errors, k }) {
  return errors[k] ? <p id={`${k}-error`} className="error-text" role="alert">{errors[k]}</p> : null;
}

function validate(form) {
  const err = {};
  if (!form.serviceId) err.serviceId = 'Choose a service.';
  if (!form.date) err.date = 'Pick a date.';
  else if (!form.time) err.time = 'Pick a time.';
  if (!form.purpose.trim()) err.purpose = 'Tell us what you need help with.';
  if (!form.fullName.trim()) err.fullName = 'Enter your full name.';
  if (!/^09\d{9}$/.test(form.mobile)) err.mobile = 'Use an 11-digit mobile number that starts with 09.';
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    err.email = 'Check the email address, for example juan@gmail.com.';
  return err;
}

export default function AppointmentForm({ form, setForm, onNext }) {
  const [services, setServices] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const clear = (...keys) => setErrors((e) => {
    const next = { ...e };
    keys.forEach((k) => delete next[k]);
    return next;
  });

  useEffect(() => {
    let active = true;
    getServices()
      .then((list) => {
        if (!active) return;
        setServices(list);
        // Fill in the name and slot length (also when the home page pre-selected a service)
        setForm((f) => {
          const s = list.find((x) => String(x.id) === String(f.serviceId)) || (f.serviceId ? null : list[0]);
          return s ? { ...f, serviceId: String(s.id), serviceName: s.name, slotMinutes: s.slot_minutes } : f;
        });
      })
      .catch(() => { if (active) setLoadError('Services couldn’t load. Check your connection and refresh the page.'); });
    return () => { active = false; };
  }, [setForm]);

  const service = services.find((s) => String(s.id) === String(form.serviceId));

  const pickService = (e) => {
    const s = services.find((x) => String(x.id) === e.target.value);
    set({ serviceId: e.target.value, serviceName: s?.name || '', slotMinutes: s?.slot_minutes || 60, date: '', time: '' });
    clear('serviceId', 'date', 'time');
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      window.requestAnimationFrame(() => document.querySelector('[aria-invalid="true"], .error-text')
        ?.closest('.form-block')?.scrollIntoView({ block: 'start' }));
      return;
    }
    onNext();
  };

  const text = (k) => ({
    value: form[k],
    'aria-invalid': Boolean(errors[k]),
    'aria-describedby': errors[k] ? `${k}-error` : undefined,
    onChange: (e) => { set({ [k]: e.target.value }); clear(k); },
  });

  return (
    <form className="booking-grid" onSubmit={submit} noValidate>
      <div className="booking-main">
        <fieldset className="form-block">
          <legend><h2>Who is visiting?</h2></legend>
          <div className="type-tiles">
            {TYPES.map(([t, desc]) => (
              <label key={t} className={`type-tile${form.visitorType === t ? ' is-picked' : ''}`}>
                <input type="radio" name="visitorType" value={t} checked={form.visitorType === t}
                  onChange={() => set({ visitorType: t })} />
                <strong>{t}</strong>
                <span>{desc}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <section className="form-block" aria-labelledby="when-title">
          <h2 id="when-title">Service and time</h2>
          {loadError && <p className="notice notice-error">{loadError}</p>}
          <label className="field">
            <span className="field-label">Service</span>
            <select className="input" value={form.serviceId} onChange={pickService} aria-invalid={Boolean(errors.serviceId)}>
              {!services.length && <option value="">Loading services…</option>}
              {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          {service && (
            <p className="service-schedule">
              Open {daysText(service.operating_days)}, {hoursText(service)}. Each appointment is {service.slot_minutes} minutes
              {service.break_start && `, with no appointments from ${fmtTime(service.break_start)} to ${fmtTime(service.break_end)}`}.
            </p>
          )}
          <Err errors={errors} k="serviceId" />

          {form.serviceId && (
            <SlotPicker
              key={form.serviceId}
              serviceId={form.serviceId}
              date={form.date}
              time={form.time}
              onPick={(pick) => { set(pick); clear('date', 'time'); }}
            />
          )}
          <Err errors={errors} k="date" />
          <Err errors={errors} k="time" />
        </section>

        <section className="form-block" aria-labelledby="purpose-title">
          <h2 id="purpose-title">What do you need help with?</h2>
          <label className="field">
            <span className="field-label">Purpose of your visit</span>
            <textarea className="input" rows="4" maxLength={1000}
              placeholder="For example: renewing my tour guide accreditation" {...text('purpose')} />
          </label>
          <Err errors={errors} k="purpose" />
        </section>

        <section className="form-block" aria-labelledby="contact-title">
          <h2 id="contact-title">How can we reach you?</h2>
          <label className="field">
            <span className="field-label">Full name</span>
            <input className="input" autoComplete="name" maxLength={120} {...text('fullName')} />
          </label>
          <Err errors={errors} k="fullName" />
          <div className="two-col">
            <div className="field">
              <label className="field-label" htmlFor="mobile">Mobile number</label>
              <input id="mobile" className="input" type="tel" inputMode="numeric" autoComplete="tel-national"
                placeholder="09XX XXX XXXX" {...text('mobile')}
                onChange={(e) => { set({ mobile: e.target.value.replace(/\D/g, '').slice(0, 11) }); clear('mobile'); }} />
              <Err errors={errors} k="mobile" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="email">Email <small>(optional)</small></label>
              <input id="email" className="input" type="email" autoComplete="email" maxLength={120}
                placeholder="name@example.com" {...text('email')} />
              <Err errors={errors} k="email" />
            </div>
          </div>
          <p className="hint">Keep this mobile number handy. You’ll need it with your reference number to change or cancel.</p>
        </section>
      </div>

      <aside className="booking-aside">
        <div className="stub summary-stub">
          <div className="stub-main">
            <p className="stub-label">Your appointment</p>
            <dl className="summary-list">
              <div><dt>Visitor</dt><dd>{form.visitorType}</dd></div>
              <div><dt>Service</dt><dd>{form.serviceName || 'Not chosen yet'}</dd></div>
              <div><dt>Date</dt><dd>{form.date ? shortDate(form.date) : 'Not chosen yet'}</dd></div>
              <div><dt>Time</dt><dd>{form.time ? fmtTime(form.time) : 'Not chosen yet'}</dd></div>
            </dl>
          </div>
          <div className="stub-foot">
            <button type="submit" className="btn btn-primary btn-block">Review my request</button>
          </div>
        </div>
      </aside>
    </form>
  );
}
