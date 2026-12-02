import { pool } from '../Config/db.js';

export const insertLink = (token, appointmentId, days) =>
  pool.query(
    `INSERT INTO survey_links (token, appointment_id, expires_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))`,
    [token, appointmentId, days]
  );

export const findByToken = async (token) =>
  (await pool.query('SELECT * FROM survey_links WHERE token = ?', [token]))[0][0];

export const findActiveLink = async (appointmentId) => {
  const sql = appointmentId == null
    ? 'SELECT * FROM survey_links WHERE appointment_id IS NULL AND expires_at > NOW() ORDER BY id DESC LIMIT 1'
    : 'SELECT * FROM survey_links WHERE appointment_id = ? AND used_at IS NULL AND expires_at > NOW() ORDER BY id DESC LIMIT 1';
  return (await pool.query(sql, appointmentId == null ? [] : [appointmentId]))[0][0];
};

// 2.1.2 Survey access through QR scan
export const findForAccess = async (token) =>
  (await pool.query(
    `SELECT l.id, l.token, l.appointment_id, l.expires_at, l.used_at,
            (l.expires_at <= NOW()) AS is_expired,
            a.reference, a.date AS appointment_date, s.name AS service_name
       FROM survey_links l
       LEFT JOIN appointments a ON a.id = l.appointment_id
       LEFT JOIN services s ON s.id = a.service_id
      WHERE l.token = ?`,
    [token]
  ))[0][0];

// Atomic: isang beses lang puwedeng gamitin ang appointment link.
// Ang office-wide link (appointment_id NULL) ay hindi nagiging "used".
// Atomic: isang beses lang puwedeng gamitin ang bawat link (appointment man o walk-in).
export const markUsed = async (token) =>
  (await pool.query(
    `UPDATE survey_links SET used_at = NOW()
      WHERE token = ? AND used_at IS NULL AND expires_at > NOW()`,
    [token]
  ))[0].affectedRows;

// May nakapagsagot na ba para sa appointment na ito?
export const hasUsedLink = async (appointmentId) =>
  (await pool.query(
    'SELECT 1 FROM survey_links WHERE appointment_id = ? AND used_at IS NOT NULL LIMIT 1',
    [appointmentId]
  ))[0].length > 0;
  