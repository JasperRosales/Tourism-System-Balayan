import { useState, useEffect } from 'react';
import AppointmentForm from './Components/Appointment.jsx';
import Review from './Components/Review.jsx';
import Confirmation from './Components/Confirmation.jsx';
import Track from './Components/Track.jsx';
import Change from './Components/Change.jsx';
import Home, { HomeNav } from './pages/home.jsx';
import SurveyLanding from './Survey/SurveyLanding.jsx';
import SurveyGate from './Survey/SurveyGate.jsx';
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

// Appointment progress indicator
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

export default function App() {
  // Open survey automatically when QR link is scanned.
  const [view, setView] = useState(() => {
    const path = window.location.pathname.replace(/\/+$/, '');
    const hash = window.location.hash;

    return path === '/survey' || hash === '#survey'
      ? 'survey'
      : 'home';
  });

  // Laging reference number muna bago ang survey. Ang token ay galing LAMANG
  // sa SurveyGate (matapos ma-verify ang reference number), hindi sa URL.
  const [gateToken, setGateToken] = useState('');
  const activeSurveyToken = gateToken;

  // Kung may ?token= sa link (lumang QR/link), tanggalin ito sa address bar at huwag gamitin.
  useEffect(() => {
    if (window.location.search.includes('token=')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.hash
      );
    }
  }, []);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(empty);
  const [result, setResult] = useState(null);
  const [trackRef, setTrackRef] = useState('');
  const [flash, setFlash] = useState('');

  // Update page title and favicon.
  useEffect(() => {
    document.title =
      view === 'home'
        ? 'Tourism Balayan'
        : 'Tourism Appointment';

    let favicon = document.querySelector("link[rel~='icon']");

    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }

    favicon.href = '/balayanlogo.png';
  }, [view]);

  // Navigate to homepage.
  const goHome = () => {
    window.history.replaceState(null, '', '/');
    setView('home');
  };

  const goHomeSection = (section) => (e) => {
    e.preventDefault();
    window.history.replaceState(null, '', `/#${section}`);
    setView('home');
    window.requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView();
    });
  };

  // Open Survey.
  const goSurvey = (e) => {
    e?.preventDefault();
    window.history.replaceState(null, '', '/#survey');
    setView('survey');
  };

  // Open Survey Responses.
  const goResponses = () => {
    setView('responses');
  };

  // Restart appointment.
  const restart = () => {
    setForm(empty);
    setResult(null);
    setStep(1);
  };

  // Open Track Appointment.
  const goTrack = (ref = '', message = '') => {
    setTrackRef(ref);
    setFlash(message);
    setView('track');
  };

  // Open Book Appointment.
  const goBook = (e) => {
    e?.preventDefault();
    setView('book');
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

      {/* NAVIGATION (nakatago kapag nasa loob na ng survey matapos ang reference number) */}
      {view !== 'home' && view !== 'book' && !(view === 'survey' && activeSurveyToken) && (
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
            <a href="/" onClick={(e) => {
              e.preventDefault();
              goHome();
            }}>
              Home
            </a>

            <a
              className={view === 'survey' ? 'active' : ''}
              href="/#survey"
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

      {view === 'book' && (
        <HomeNav
          homePage={false}
          onBook={goBook}
          onTrack={() => goTrack()}
          onHome={(e) => {
            e.preventDefault();
            goHome();
          }}
          onSurvey={goSurvey}
          onAbout={goHomeSection('about')}
          onContact={goHomeSection('contact')}
        />
      )}

      {/* SURVEY: reference number muna, saka lang ang survey */}
      {view === 'survey' && (
        <div className="csm-page">
          {activeSurveyToken
            ? <SurveyLanding
                token={activeSurveyToken}
                navActions={{
                  onHome: (e) => {
                    e.preventDefault();
                    goHome();
                  },
                  onSurvey: goSurvey,
                  onBook: goBook,
                  onTrack: (e) => {
                    e.preventDefault();
                    goTrack();
                  },
                }}
              />
            : <SurveyGate onVerified={setGateToken} onBack={goHome} />}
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