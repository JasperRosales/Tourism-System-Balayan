import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { API_BASE } from './api.js';

// Address ng site na ilalagay sa QR. Kung wala ang VITE_SURVEY_URL, ginagamit ang address
// na ginamit mo sa pagbukas ng page (kaya kung binuksan mo gamit ang IP o tunnel, iyon ang mapupunta sa QR).
const siteOrigin = () =>
  (import.meta.env.VITE_SURVEY_URL || window.location.origin).replace(/\/+$/, '');

const onLocalhost = () =>
  !import.meta.env.VITE_SURVEY_URL &&
  /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);

// Kunin ang token na galing sa backend (kahit nasa "token" field o nasa loob ng link).
function tokenFrom(data) {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.token === 'string' && data.token) return data.token;
  for (const value of Object.values(data)) {
    const match = typeof value === 'string' && value.length < 500 && /[?&]token=([^&\s#]+)/.exec(value);
    if (match) return decodeURIComponent(match[1]);
  }
  return '';
}

// "Scan Me" card. Ang QR ay ginagawa sa browser mismo mula sa address ng site,
// kaya hindi ito mawawala at hindi ito tumuturo sa maling address.
export default function SurveyQRCard() {
  const [card, setCard] = useState(null); // { qr, link }

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function load() {
      let token = '';
      try {
        const res = await fetch(`${API_BASE}/survey/access`, { signal: controller.signal });
        if (res.ok) token = tokenFrom(await res.json());
      } catch {
        // hindi maabot ang backend: plain na survey link ang gagamitin
      }
      if (!active) return;

      const link = `${siteOrigin()}/survey${token ? `?token=${encodeURIComponent(token)}` : ''}`;
      try {
        const qr = await QRCode.toDataURL(link, { width: 400, margin: 2, errorCorrectionLevel: 'M' });
        if (active) setCard({ qr, link });
      } catch {
        // wala nang magagawa
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return (
    <div className="survey-qr">
      <h3>Scan Me</h3>

      {card ? (
        <>
          <img src={card.qr} alt="Survey QR code" width="220" height="220" />
          <p>Scan this QR code to answer our survey.</p>
          <p><a href={card.link}>Or open the survey link</a></p>
        </>
      ) : (
        <p>Preparing survey QR code...</p>
      )}

      {onLocalhost() && (
        <p style={{ fontSize: '0.8rem' }}>
          Nakabukas ito sa localhost, kaya hindi ito mabubuksan ng ibang phone.
          Buksan ang site gamit ang IP ng PC (hal. http://192.168.1.13:5173) o ang public link.
        </p>
      )}
    </div>
  );
}