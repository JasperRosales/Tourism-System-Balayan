// Home page: hero with the next open slot, the office's services, places, survey QR, about and contact.
import { useEffect, useState } from 'react';
import { getOpenings } from '../api.js';
import { Link } from '../Components/Link.jsx';
import { Hero, Services } from './HomeHero.jsx';
import SurveyQRCard from '../Survey/SurveyQRCard.jsx';
import '../styles/home.css';

const MAPS = 'https://www.google.com/maps/search/?api=1&query=Balayan+Municipal+Hall+Batangas';

function Photo({ name, widths, sizes, width, height, alt }) {
  const largest = widths[widths.length - 1];
  return (
    <img
      src={`/img/${name}-${largest}.webp`}
      srcSet={widths.map((w) => `/img/${name}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  );
}

function Places() {
  return (
    <section id="places" className="places page" aria-labelledby="places-title">
      <div className="section-head">
        <h2 id="places-title">Around Balayan</h2>
        <p className="muted">A coastal town on Balayan Bay, known for its old stone church, its baywalk and a fiesta like no other.</p>
      </div>

      <div className="places-grid">
        <figure className="place place-feature">
          <Photo name="lechon" widths={[480, 640]} sizes="(max-width: 760px) 100vw, 58vw" width="640" height="480"
            alt="Roasted pigs dressed in colorful costumes and sunglasses carried through a crowd under fiesta bunting" />
          <figcaption>
            <h3>Parada ng Lechon</h3>
            <p>
              Every June 24, the feast of St. John the Baptist, dressed-up lechon are paraded through
              the streets, and nobody in the crowd stays dry.
            </p>
          </figcaption>
        </figure>

        <figure className="place">
          <Photo name="baywalk" widths={[480, 960]} sizes="(max-width: 760px) 100vw, 38vw" width="960" height="749"
            alt="The Balayan baywalk with the red I Love Balayan sign beside the sea" />
          <figcaption>
            <h3>Balayan Baywalk</h3>
            <p>A seaside promenade with the I ♥ Balayan sign and wide views of the bay.</p>
            <small>Photo: Boss Ala-Eh</small>
          </figcaption>
        </figure>

        <figure className="place">
          <Photo name="town" widths={[480, 640]} sizes="(max-width: 760px) 100vw, 38vw" width="640" height="504"
            alt="Aerial view of the Balayan town center, its rotunda and the hills beyond" />
          <figcaption>
            <h3>The poblacion</h3>
            <p>The town center around the rotunda, a short walk from the municipal hall.</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function SurveyBand() {
  return (
    <section id="survey" className="survey-band" aria-labelledby="survey-title">
      <div className="page survey-band-inner">
        <div>
          <h2 id="survey-title">Finished your visit? Tell us how it went.</h2>
          <p>
            The Client Satisfaction Measurement survey takes about five minutes. Scan the code with
            your phone, then enter your appointment reference number.
          </p>
          <p>
            Walked in without an appointment? Ask the staff for the walk-in number. Your answers are kept
            confidential, and every question about you is optional.
          </p>
          <Link to="/survey" className="btn btn-sun">Rate your visit</Link>
        </div>
        <SurveyQRCard />
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="about page" aria-labelledby="about-title">
      <div className="about-story">
        <h2 id="about-title">About the Tourism Office</h2>
        <p>
          Balayan is a historic municipality in Batangas known for its cultural heritage, its
          landmarks and a community that loves a good fiesta. From the parish church to the Parada ng
          Lechon, it offers visitors a real taste of Filipino culture and hospitality.
        </p>
        <p>
          The Tourism Office promotes the town’s destinations, looks after its cultural identity, and
          helps visitors, tour guides and local businesses with information, accreditation and events.
        </p>
      </div>
      <div className="about-pillars">
        <div>
          <h3>Our mission</h3>
          <p>
            To promote Balayan as a welcoming destination while preserving its heritage, supporting
            local communities, and delivering quality tourism services.
          </p>
        </div>
        <div>
          <h3>Our vision</h3>
          <p>
            Balayan, a recognized heritage and cultural destination where history, tradition and
            community thrive together.
          </p>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="contact page" aria-labelledby="contact-title">
      <h2 id="contact-title">Visit or reach the office</h2>
      <dl className="contact-list">
        <div>
          <dt>Address</dt>
          <dd>
            Municipal Hall, Poblacion, Balayan, Batangas 4213
            <br />
            <a href={MAPS} target="_blank" rel="noreferrer">Open in Google Maps</a>
          </dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd><a href="tel:+63437798380">(043) 779-8380</a></dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd><a href="mailto:info@balayan.gov.ph">info@balayan.gov.ph</a></dd>
        </div>
        <div>
          <dt>Office hours</dt>
          <dd>Monday to Friday, 8:00 AM to 4:00 PM</dd>
        </div>
      </dl>
    </section>
  );
}

export default function Home() {
  const [openings, setOpenings] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getOpenings()
      .then((list) => { if (active) setOpenings(list); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  return (
    <>
      <Hero openings={openings} failed={failed} />
      <Services openings={openings} failed={failed} />
      <Places />
      <SurveyBand />
      <About />
      <Contact />
    </>
  );
}
