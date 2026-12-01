import { useState } from 'react';
import { Link } from 'react-router-dom';
import { verifyServicesAccess } from '../api.js';
import Services from '../pages/Services.jsx';

export default function ServicesAccessGate() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');

    if (!password) {
      setError('Enter the Services & Availability password.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setBusy(true);
    try {
      const result = await verifyServicesAccess(password);
      setAccessToken(result.token);
      setPassword('');
    } catch (err) {
      setError(err.status === 403
        ? 'Admin access is required to manage services and availability.'
        : err.message);
    } finally {
      setBusy(false);
    }
  }

  if (accessToken) {
    return <Services accessToken={accessToken} />;
  }

  return (
    <section className="card services-auth-card">
      <h1>Password required</h1>
      <p className="sub">Enter password to access Services &amp; Availability.</p>

      <form onSubmit={submit} noValidate>
        {error && <p id="services-password-error" className="alert" role="alert">{error}</p>}

        <label className="field">
          Services &amp; Availability password
          <span className="pw-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              aria-describedby={error ? 'services-password-error' : undefined}
              autoFocus
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        <button className="btn primary block" type="submit" disabled={busy}>
          {busy ? 'Verifying...' : 'Continue'}
        </button>
      </form>

      <p className="small"><Link to="/appointments">Back to Requests</Link></p>
    </section>
  );
}
