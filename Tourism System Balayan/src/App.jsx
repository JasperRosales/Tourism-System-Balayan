import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from './router.js';
import SiteHeader from './Components/SiteHeader.jsx';
import SiteFooter from './Components/SiteFooter.jsx';
import Banderitas from './Components/Banderitas.jsx';
import Home from './pages/Home.jsx';

// Booking, tracking and survey load only when opened (smaller first load for the home page)
const Booking = lazy(() => import('./pages/Booking.jsx'));
const Track = lazy(() => import('./Components/Track.jsx'));
const Change = lazy(() => import('./Components/Change.jsx'));
const SurveyGate = lazy(() => import('./Survey/SurveyGate.jsx'));
const SurveyLanding = lazy(() => import('./Survey/SurveyLanding.jsx'));

const TITLES = {
  '/book': 'Book an appointment',
  '/track': 'Track a booking',
  '/track/change': 'Change your appointment',
  '/survey': 'Rate your visit',
};

function Loading() {
  return (
    <div className="page page-loading" role="status">
      <div className="spinner" />
      <span className="visually-hidden">Loading</span>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { path, query, state } = location;
  // The survey token only ever comes from the reference-number gate, never from the URL
  const [surveyToken, setSurveyToken] = useState('');

  // Old QR codes carried ?token= in the link: drop it from the address bar and ignore it
  useEffect(() => {
    if (window.location.search.includes('token=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  }, []);

  useEffect(() => {
    document.title = TITLES[path] ? `${TITLES[path]} · Visit Balayan` : 'Visit Balayan · Tourism Office of Balayan';
  }, [path]);

  let page;
  if (path === '/book') {
    page = <Booking prefill={state.prefill} />;
  } else if (path === '/track') {
    const ref = query.get('ref') || '';
    page = <Track key={ref} initialRef={ref} flash={state.flash} />;
  } else if (path === '/track/change') {
    page = <Change reference={query.get('ref') || ''} />;
  } else if (path === '/survey') {
    page = surveyToken
      ? <SurveyLanding token={surveyToken} onRestart={() => setSurveyToken('')} />
      : <SurveyGate onVerified={setSurveyToken} />;
  } else {
    page = <Home />;
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader path={path} />
      <Banderitas className={path === '/' ? 'is-unfurling' : ''} />
      <main id="main">
        <Suspense fallback={<Loading />}>{page}</Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
