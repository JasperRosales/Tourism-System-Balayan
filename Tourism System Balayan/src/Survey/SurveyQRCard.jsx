import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

// Address ng site na ilalagay sa QR. Kung wala ang VITE_SURVEY_URL, ginagamit ang address
// na ginamit mo sa pagbukas ng page.
const siteOrigin = () =>
  (import.meta.env.VITE_SURVEY_URL || window.location.origin).replace(/\/+$/, '');

// "Scan Me" card. Plain na /survey link ang laman ng QR (walang token).
// Pagka-scan, hihingin ang reference number ng appointment (Completed) o ang walk-in reference.
export default function SurveyQRCard() {
  const [card, setCard] = useState(null); // { qr, link }

  useEffect(() => {
    let active = true;
    const link = `${siteOrigin()}/survey`;
    QRCode.toDataURL(link, { width: 400, margin: 2, errorCorrectionLevel: 'M' })
      .then((qr) => { if (active) setCard({ qr, link }); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <div className="survey-qr">
      <h3>Scan Me</h3>

      {card ? (
        <>
          <img src={card.qr} alt="Survey QR code" width="220" height="220" />
          <p>Scan this QR code to answer our survey.</p>
          <p>Have your appointment reference number ready.</p>
          <p><a href={card.link}>Or open the survey link</a></p>
        </>
      ) : (
        <p>Preparing survey QR code...</p>
      )}

    </div>
  );
}