// Models: SQL queries lang. Walang business rules dito.
import { pool } from '../Config/db.js';

export const countByStatus = async (from, to) =>
  (await pool.query(
    `SELECT status, COUNT(*) AS c
     FROM appointments
     WHERE date BETWEEN ? AND ?
     GROUP BY status`,
    [from, to]
  ))[0];
