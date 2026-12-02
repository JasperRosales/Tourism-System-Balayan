import { useState } from 'react';
import { Link } from './Link.jsx';
import '../styles/chrome.css';

const LINKS = [
  { to: '/#places', label: 'Places' },
  { to: '/#services', label: 'Services' },
  { to: '/survey', label: 'Rate your visit', path: '/survey' },
  { to: '/#contact', label: 'Contact' },
];

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Visit Balayan, home">
      <img src="/img/logo-96.webp" alt="" width="44" height="44" />
      <span>
        <strong>Visit Balayan</strong>
        <small>Tourism Office of Balayan</small>
      </span>
    </Link>
  );
}

// One header for every page (the old site had three different ones)
export default function SiteHeader({ path }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = (p) => (p && path.startsWith(p) ? 'page' : undefined);

  return (
    <header className="site-header">
      <div className="site-header-bar page">
        <Brand />

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-icon" aria-hidden="true" />
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <nav id="site-menu" className={`site-nav${open ? ' is-open' : ''}`} aria-label="Main">
          <ul>
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} aria-current={current(l.path)} onClick={close}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <div className="site-nav-actions">
            <Link to="/track" className="btn btn-outline" aria-current={current('/track')} onClick={close}>
              Track a booking
            </Link>
            <Link to="/book" className="btn btn-primary" aria-current={current('/book')} onClick={close}>
              Book an appointment
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
