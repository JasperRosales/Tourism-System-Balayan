import { pool } from '../Config/db.js';

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Backend: fetch an active personnel account by username
export const findByUsername = async (username) =>
  (await pool.query('SELECT * FROM admins WHERE username=? AND active=1', [username]))[0][0];
