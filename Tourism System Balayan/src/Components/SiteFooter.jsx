import { Link } from './Link.jsx';
import { Brand } from './SiteHeader.jsx';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page site-footer-grid">
        <div className="site-footer-brand">
          <Brand />
          <p>
            The Municipal Tourism Office helps visitors, guides and local businesses plan
            and do their business in Balayan, Batangas.
          </p>
        </div>

        <nav aria-label="Appointments">
          <h2>Appointments</h2>
          <ul>
            <li><Link to="/book">Book an appointment</Link></li>
            <li><Link to="/track">Track, reschedule or cancel</Link></li>
            <li><Link to="/survey">Rate your visit</Link></li>
          </ul>
        </nav>

        <div>
          <h2>Tourism Office</h2>
          <address>
            Municipal Hall, Poblacion
            <br />
            Balayan, Batangas 4213
            <br />
            <a href="tel:+63437798380">(043) 779-8380</a>
            <br />
            <a href="mailto:info@balayan.gov.ph">info@balayan.gov.ph</a>
          </address>
        </div>
      </div>
      <p className="page site-footer-note">Municipality of Balayan, Province of Batangas</p>
    </footer>
  );
}
