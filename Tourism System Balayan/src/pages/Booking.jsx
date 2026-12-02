// [Breakdown 1.1.1] Appointment request: Details -> Review -> Confirmation
import { useState } from 'react';
import AppointmentForm from '../Components/Appointment.jsx';
import Review from '../Components/Review.jsx';
import Confirmation from '../Components/Confirmation.jsx';
import '../styles/booking.css';

const EMPTY = {
  visitorType: 'Citizen',
  serviceId: '',
  serviceName: '',
  slotMinutes: 60,
  date: '',
  time: '',
  purpose: '',
  fullName: '',
  email: '',
  mobile: '',
};

const STEPS = ['Your details', 'Review', 'Reference number'];

function Stepper({ step }) {
  return (
    <ol className="stepper" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < step || step === 3 ? 'done' : n === step ? 'current' : 'todo';
        return (
          <li key={label} className={`step is-${state}`} aria-current={n === step ? 'step' : undefined}>
            <span className="step-dot" aria-hidden="true">{state === 'done' ? '✓' : n}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}

export default function Booking({ prefill }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(prefill || {}) }));
  const [step, setStep] = useState(1);
  const [result, setResult] = useState(null);

  const go = (n) => {
    setStep(n);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="page booking">
      {step < 3 && (
        <div className="booking-head">
          <h1>{step === 1 ? 'Book an appointment' : 'Check your request'}</h1>
          <p className="lede">
            {step === 1
              ? 'Choose a service and a time that suits you. The office reviews every request and confirms it.'
              : 'Make sure everything is right. You can still go back and change it.'}
          </p>
        </div>
      )}
      <Stepper step={step} />

      {step === 1 && <AppointmentForm form={form} setForm={setForm} onNext={() => go(2)} />}
      {step === 2 && (
        <Review form={form} onEdit={() => go(1)} onDone={(r) => { setResult(r); go(3); }} />
      )}
      {step === 3 && (
        <Confirmation form={form} result={result} onNew={() => { setForm(EMPTY); setResult(null); go(1); }} />
      )}
    </div>
  );
}
