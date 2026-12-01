import { useEffect, useState } from 'react';
import {
  getAppointments,
  getSurveyLinkOffice,
  getSurveyLinkForAppointment,
} from '../api.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function printQr({ title, qr, link }) {
  const w = window.open('', '_blank', 'width=600,height=780');
  if (!w) return alert('Please allow pop-ups to print the QR code.');
  w.document.write(`<!doctype html><html><head><title>${esc(title)}</title>
    <style>
      body{font-family:'Segoe UI',Arial,sans-serif;text-align:center;padding:40px;color:#12264b}
      img{width:360px;height:360px}
      p{word-break:break-all;color:#555;font-size:13px}
    </style></head><body>
      <h2>Visit Balayan</h2>
      <h3>${esc(title)}</h3>
      <img src="${qr}" alt="Survey QR code" />
      <p>Scan to answer the Client Satisfaction Survey</p>
      <p>${esc(link)}</p>
      <script>window.onload = function () { window.print(); };<\/script>
    </body></html>`);
  w.document.close();
}

function QrCard({ title, data }) {
  if (!data) return null;
  const filename = `${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`;

  return (
    <div className="card sqr-card">
      <h2>{title}</h2>
      <img className="sqr-img" src={data.qr} alt={`Survey QR code for ${title}`} />
      <p className="small muted sqr-link">{data.link}</p>
      {data.expiresAt && <p className="small muted">Valid until {data.expiresAt}</p>}
      <div className="sqr-actions">
        <a className="btn primary" href={data.qr} download={filename}>Download</a>
        <button type="button" className="btn" onClick={() => printQr({ title, ...data })}>Print</button>
        <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(data.link)}>Copy link</button>
      </div>
    </div>
  );
}

export default function SurveyQR() {
  const [office, setOffice] = useState(null);
  const [completed, setCompleted] = useState([]);
  const [shown, setShown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [o, list] = await Promise.all([
          getSurveyLinkOffice(),
          getAppointments({ status: 'Completed' }),
        ]);
        setOffice(o);
        setCompleted(Array.isArray(list) ? list : []);
      } catch (e) {
        setError(e.message || 'Unable to load the survey QR codes.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const showFor = async (a) => {
    setBusy(a.reference);
    setError('');
    try {
      const data = await getSurveyLinkForAppointment(a.reference);
      setShown({ title: `Appointment ${a.reference}`, data });
    } catch (e) {
      setError(e.message || 'Unable to create the survey link.');
    } finally {
      setBusy('');
    }
  };

  if (loading) return <p className="center-note">Loading survey QR codes...</p>;

  return (
    <>
      <h1>Survey QR code</h1>
      <p className="sub">
        View, download, or print the Client Satisfaction Survey QR code for the whole office or for a completed appointment.
      </p>

      {error && <p className="alert" role="alert">{error}</p>}

      <div className="sqr-grid">
        <QrCard title="Office survey QR" data={office} />

        <div>
          <div className="card">
            <h2>Completed appointments</h2>
            {completed.length === 0 ? (
              <p className="muted">No completed appointments yet.</p>
            ) : (
              <ul className="sqr-list">
                {completed.map((a) => (
                  <li key={a.id}>
                    <div>
                      <b>{a.reference}</b>
                      <div className="small muted">{a.full_name} · {a.service_name} · {a.date}</div>
                    </div>
                    <button
                      type="button"
                      className="btn primary"
                      disabled={busy === a.reference}
                      onClick={() => showFor(a)}
                    >
                      {busy === a.reference ? 'Loading...' : 'Show QR'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {shown && <QrCard title={shown.title} data={shown.data} />}
        </div>
      </div>
    </>
  );
}