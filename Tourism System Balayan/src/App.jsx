// Client site shell. Views: home -> book (1.1.1, 1.1.2) -> review -> confirmation (1.1.1); track and change (1.1.3); survey.

import { useState, useEffect } from 'react';

import AppointmentForm from './Components/Appointment.jsx';
import Review from './Components/Review.jsx';
import Confirmation from './Components/Confirmation.jsx';
import Track from './Components/Track.jsx';
import Change from './Components/Change.jsx';
import Home from './pages/home.jsx';
import SurveyForm from './Survey/SurveyForm.jsx';
import ResponsesPage from './Survey/ResponsesPage.jsx';
import './Survey/survey.css';

const empty = {
  visitorType: 'Citizen',
  serviceId: '',
  serviceName: '',
  date: '',
  time: '',
  purpose: '',
  fullName: '',
  email: '',
  mobile: '',
};

// [Breakdown 1.1.1] Implement appointment request submission
// Frontend: 3-step progress indicator for the booking flow (Details, Review, Confirmation)
function Stepper({ step }) {
  const items = ['Details', 'Review', 'Confirmation'];

  return (
    <ol className="stepper">
      {items.map((label, i) => {
        const n = i + 1;
        const state =
          step > n || step === 3
            ? 'done'
            : step === n
            ? 'current'
            : '';

        return (
          <li key={label} className={state}>
            <span>{state === 'done' ? '✓' : n}</span> {label}
          </li>
        );
      })}
    </ol>
  );
}

// [Breakdown 1.1.1] Implement appointment request submission
// Frontend: book view: Appointment form -> Review -> Confirmation
// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Frontend: track and change views for status tracking, rescheduling and cancelling
export default function App() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(empty);
  const [result, setResult] = useState(null);

  // Navigation (bubukas agad sa survey kung #survey ang URL, hal. galing sa QR code)
  const [view, setView] = useState(() =>
    window.location.hash === '#survey' ? 'survey' : 'home'
  );
  const [trackRef, setTrackRef] = useState('');
  const [flash, setFlash] = useState('');

  // Sundan ang pagbabago ng hash (back/forward button o manual na pag-type ng URL)
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#survey') setView('survey');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Restart appointment
  const restart = () => {
    setForm(empty);
    setResult(null);
    setStep(1);
  };

  // Open Track Appointment
  const goTrack = (ref = '', message = '') => {
    setTrackRef(ref);
    setFlash(message);
    setView('track');
  };

  // Open Book Appointment
  const goBook = (e) => {
    e?.preventDefault();
    setView('book');
  };

  // Open Survey
  const goSurvey = (e) => {
    e?.preventDefault();
    window.history.replaceState(null, '', '#survey');
    setView('survey');
  };

  // Balik sa Home
  const goHome = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setView('home');
  };

  return (
    <>
      {/* LANDING PAGE */}
      {view === 'home' && (
        <Home
          onBook={goBook}
          onTrack={() => goTrack()}
          onSurvey={goSurvey}
        />
      )}

      {/* APPOINTMENT / SURVEY NAVIGATION */}
      {view !== 'home' && (
        <header className="topbar">
          <div
            className="brand"
            onClick={goHome}
            style={{ cursor: 'pointer' }}
          >
            <img
              src="/balayanlogo.png"
              alt="Visit Balayan logo"
              className="logo"
            />

            <div>
              <strong>Visit Balayan</strong>
              <small>Tourism Office of Balayan</small>
            </div>
          </div>

          <nav>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                goHome();
              }}
            >
              Home
            </a>

            <a
              className={view === 'survey' ? 'active' : ''}
              href="#survey"
              onClick={goSurvey}
            >
              Survey
            </a>

            <a
              className={view === 'book' ? 'active' : ''}
              href="#book"
              onClick={goBook}
            >
              Book Appointment
            </a>

            <a
              className={
                view === 'track' || view === 'change'
                  ? 'active'
                  : ''
              }
              href="#track"
              onClick={(e) => {
                e.preventDefault();
                goTrack();
              }}
            >
              Track Appointment
            </a>
          </nav>
        </header>
      )}

      {/* SURVEY */}
      {view === 'survey' && (
        <div className="csm-page">
          <SurveyForm onBack={goHome} />
        </div>
      )}

      {/* SURVEY RESPONSES */}
      {view === 'responses' && (
        <div className="csm-page">
          <ResponsesPage />
        </div>
      )}

      {/* TRACK APPOINTMENT */}
      {view === 'track' && (
        <main>
          <Track
            key={trackRef}
            initialRef={trackRef}
            flash={flash}
            onChange={(ref) => {
              setTrackRef(ref);
              setFlash('');
              setView('change');
            }}
          />
        </main>
      )}

      {/* CHANGE / RESCHEDULE APPOINTMENT */}
      {view === 'change' && (
        <main>
          <Change
            reference={trackRef}
            onBack={() => goTrack(trackRef)}
            onDone={(message) => goTrack(trackRef, message)}
          />
        </main>
      )}

      {/* BOOK APPOINTMENT */}
      {view === 'book' && (
        <main className={step === 3 ? 'narrow' : ''}>
          {step !== 3 && (
            <>
              <h1>
                {step === 1
                  ? 'Book your appointment'
                  : 'Review your appointment'}
              </h1>

              <p className="sub">
                {step === 1
                  ? 'Choose your visitor type and tell us when and why you would like to visit.'
                  : 'Please check everything below. You can still make changes before you submit.'}
              </p>
            </>
          )}

          <Stepper step={step} />

          {step === 1 && (
            <AppointmentForm
              form={form}
              setForm={setForm}
              onNext={() => setStep(2)}
            />
          )}

          {step === 2 && (
            <Review
              form={form}
              onEdit={() => setStep(1)}
              onDone={(r) => {
                setResult(r);
                setStep(3);
              }}
            />
          )}

          {step === 3 && (
            <Confirmation
              form={form}
              result={result}
              onNew={restart}
              onTrack={(ref) => goTrack(ref)}
            />
          )}
        </main>
      )}
    </>
  );
}