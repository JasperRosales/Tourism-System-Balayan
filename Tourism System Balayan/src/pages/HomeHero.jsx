import { Link } from '../Components/Link.jsx';
import { daysText, fmtTime, hoursText, longDate } from '../utils.js';

const prefillFor = (s) => ({
  serviceId: String(s.id),
  serviceName: s.name,
  date: s.next.date,
  time: s.next.time,
});

// The soonest bookable slot across all services, as a claim stub
function NextOpening({ openings, failed }) {
  const soonest = (openings || [])
    .filter((s) => s.next)
    .sort((a, b) => `${a.next.date}${a.next.time}`.localeCompare(`${b.next.date}${b.next.time}`))[0];

  return (
    <aside className="stub hero-stub" aria-live="polite">
      <div className="stub-main">
        <p className="stub-label">Next opening</p>
        {soonest ? (
          <>
            <p className="stub-date">{longDate(soonest.next.date).replace(/, \d{4}$/, '')}</p>
            <p className="stub-time">{fmtTime(soonest.next.time)}</p>
            <p className="stub-service">{soonest.name}</p>
          </>
        ) : (
          <p className="stub-date">
            {failed ? 'Open the booking page to see dates.' : openings ? 'No openings in the next 30 days.' : 'Checking the calendar…'}
          </p>
        )}
      </div>
      <div className="stub-foot">
        {soonest ? (
          <Link to="/book" state={{ prefill: prefillFor(soonest) }} className="btn btn-sun btn-block">
            Book this time
          </Link>
        ) : (
          <Link to="/book" className="btn btn-sun btn-block">See all dates</Link>
        )}
      </div>
    </aside>
  );
}

export function Hero({ openings, failed }) {
  return (
    <section className="hero page" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title" className="hero-title">Visit Balayan</h1>
        <p className="lede">
          Book a time with the Municipal Tourism Office, check on your request, and tell us how
          your visit went. No queueing for a number at the municipal hall.
        </p>
        <div className="hero-actions">
          <Link to="/book" className="btn btn-primary">Book an appointment</Link>
          <Link to="/track" className="btn btn-outline">Track a booking</Link>
        </div>
      </div>

      <figure className="hero-photo">
        <img
          src="/img/church-960.webp"
          srcSet="/img/church-480.webp 480w, /img/church-960.webp 960w, /img/church-1600.webp 1600w"
          sizes="(max-width: 900px) 100vw, 46vw"
          width="960"
          height="720"
          alt="The stone facade and brick bell tower of the Immaculate Concepcion Parish church in Balayan"
          fetchPriority="high"
        />
        <figcaption>Immaculate Concepcion Parish, Poblacion</figcaption>
      </figure>

      <NextOpening openings={openings} failed={failed} />
    </section>
  );
}

// Live list of what the office handles, with each service's days, hours and next opening
export function Services({ openings, failed }) {
  return (
    <section id="services" className="services page" aria-labelledby="services-title">
      <div className="section-head">
        <h2 id="services-title">What the office can help with</h2>
        <p className="muted">
          Each service has its own schedule. Pick one and we’ll show you the dates and times that are still open.
        </p>
      </div>

      {failed && (
        <p className="notice notice-warn">
          Service hours couldn’t load right now. You can still <Link to="/book">book an appointment</Link>.
        </p>
      )}
      {!openings && !failed && <p className="muted" role="status">Loading services…</p>}

      {openings && (
        <ul className="service-list">
          {openings.map((s) => (
            <li key={s.id} className="service-row">
              <h3>{s.name}</h3>
              <p className="service-hours">
                {daysText(s.operating_days)}, {hoursText(s)}
                <span className="muted">{s.slot_minutes}-minute appointments</span>
              </p>
              <p className="service-next">
                {s.next ? (
                  <>
                    <span className="muted">Next opening</span>
                    {longDate(s.next.date).replace(/, \d{4}$/, '')}, {fmtTime(s.next.time)}
                  </>
                ) : (
                  <span className="muted">Fully booked for the next 30 days</span>
                )}
              </p>
              <Link
                to="/book"
                state={{ prefill: s.next ? prefillFor(s) : { serviceId: String(s.id), serviceName: s.name } }}
                className="btn btn-outline"
                aria-label={`Book ${s.name}`}
              >
                Book
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
