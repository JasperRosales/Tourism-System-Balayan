// 2.1.2 Survey access: checks the one-time token, then shows the intro, the form and the thank-you
import { useEffect, useState } from 'react';
import { resolveSurveyLink } from '../api.js';
import { Link } from '../Components/Link.jsx';
import { longDate, today } from '../utils.js';
import SurveyForm from './SurveyForm.jsx';
import '../styles/survey.css';

const BLOCKED = {
  invalid: ['This survey link isn’t valid', 'Enter your reference number again to get a fresh one.'],
  expired: ['This survey link has expired', 'Enter your reference number again, or ask the office for help.'],
  used: ['You already answered this survey', 'Thank you! Each visit can be rated once.'],
  network: ['We couldn’t reach the server', 'Check your connection and try again.'],
};

function StatusPanel({ tone, title, children }) {
  return (
    <div className="page survey-page">
      <div className={`panel survey-status is-${tone}`} role="status">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

export default function SurveyLanding({ token, onRestart }) {
  const [state, setState] = useState({ status: 'loading' });
  const [stage, setStage] = useState('intro'); // intro | form | done
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    resolveSurveyLink(token)
      .then((info) => { if (active) setState({ status: 'ready', info }); })
      .catch((err) => { if (active) setState({ status: 'blocked', reason: err.reason || 'invalid' }); });
    return () => { active = false; };
  }, [token, attempt]);

  if (state.status === 'loading') {
    return <StatusPanel tone="info" title="Opening your survey…"><div className="spinner" /></StatusPanel>;
  }

  if (state.status === 'blocked') {
    const [title, text] = BLOCKED[state.reason] || BLOCKED.invalid;
    return (
      <StatusPanel tone={state.reason === 'used' ? 'ok' : 'warn'} title={title}>
        <p>{text}</p>
        {state.reason === 'network' ? (
          <button type="button" className="btn btn-primary"
            onClick={() => { setState({ status: 'loading' }); setAttempt((n) => n + 1); }}>
            Try again
          </button>
        ) : state.reason !== 'used' && (
          <button type="button" className="btn btn-primary" onClick={onRestart}>Enter my reference number</button>
        )}
      </StatusPanel>
    );
  }

  if (stage === 'done') {
    return (
      <StatusPanel tone="ok" title="Salamat po! Your answers are in.">
        <p>The Tourism Office reads every response. It helps us serve the next visitor better.</p>
        <Link to="/" className="btn btn-outline">Back to Visit Balayan</Link>
      </StatusPanel>
    );
  }

  const { info } = state;
  const visitDate = info.date ? String(info.date).slice(0, 10) : '';

  return (
    <div className="page survey-page">
      <div className="survey-head">
        <h1>Client Satisfaction Measurement</h1>
        <p className="lede">
          Tell us about the transaction you just finished. Your answers help this office provide a better service.
        </p>
        {(info.service || visitDate) && (
          <dl className="survey-visit">
            {info.service && <div><dt>Service</dt><dd>{info.service}</dd></div>}
            {visitDate && <div><dt>Visit date</dt><dd>{longDate(visitDate)}</dd></div>}
            {info.reference && <div><dt>Reference</dt><dd>{info.reference}</dd></div>}
          </dl>
        )}
      </div>

      {stage === 'intro' ? (
        <div className="panel survey-start">
          <p>
            It takes about five minutes. Personal details are optional and kept confidential, and you can
            stop anytime.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setStage('form')}>Begin</button>
        </div>
      ) : (
        <SurveyForm
          token={token}
          // A future date would fail validation, so only pre-fill a real past or present visit
          initial={{ service: info.service || '', date: visitDate && visitDate <= today() ? visitDate : '' }}
          onSubmitted={() => { setStage('done'); window.scrollTo({ top: 0 }); }}
        />
      )}
    </div>
  );
}
