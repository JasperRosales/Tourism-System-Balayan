import { pool } from '../Config/db.js';

export const fetchSuggestions = async (from, to, search) => {
  let sql = `SELECT id, COALESCE(survey_date, DATE(created_at)) AS date, suggestions
             FROM survey_responses
             WHERE suggestions IS NOT NULL AND TRIM(suggestions) <> ''`;
  const params = [];

  if (from) {
    sql += ' AND COALESCE(survey_date, DATE(created_at)) >= ?';
    params.push(from);
  }
  if (to) {
    sql += ' AND COALESCE(survey_date, DATE(created_at)) <= ?';
    params.push(to);
  }
  if (search) {
    sql += ' AND suggestions LIKE ?';
    params.push(`%${search}%`);
  }

  sql += ' ORDER BY date DESC, id DESC';

  const [rows] = await pool.query(sql, params);
  return rows;
};
