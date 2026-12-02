import { useEffect, useState } from 'react';

// Address of the site to put in the QR. Without VITE_SURVEY_URL, the address this page was opened from.
const siteOrigin = () => (import.meta.env.VITE_SURVEY_URL || window.location.origin).replace(/\/+$/, '');

// Plain /survey link (no token). After scanning, the visitor enters their reference number.
// The QR library is loaded only when this card is shown, so it isn't part of the first download.
export default function SurveyQRCard() {
  const [qr, setQr] = useState(null);
  const link = `${siteOrigin()}/survey`;

  useEffect(() => {
    let active = true;
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(link, { width: 440, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#14252c', light: '#ffffff' } }))
      .then((url) => { if (active) setQr(url); })
      .catch(() => {});
    return () => { active = false; };
  }, [link]);

  return (
    <figure className="qr-card">
      {qr ? (
        <img src={qr} alt="QR code that opens the visitor survey" width="220" height="220" />
      ) : (
        <div className="qr-placeholder" role="status">Preparing the code…</div>
      )}
      <figcaption>
        Point your phone camera here
        <a href={link}>{link.replace(/^https?:\/\//, '')}</a>
      </figcaption>
    </figure>
  );
}
