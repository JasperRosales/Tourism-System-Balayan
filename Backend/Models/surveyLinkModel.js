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