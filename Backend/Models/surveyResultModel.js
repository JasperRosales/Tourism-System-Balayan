import { pool } from '../Config/db.js';

export const fetchResponses = async (from, to, service) => {
  let sql = `SELECT client_type, sex, age, region, service, cc1, cc2, cc3,
                    sqd0, sqd1, sqd2, sqd3, sqd4, sqd5, sqd6, sqd7, sqd8
             FROM survey_responses WHERE 1=1`;
  const params = [];

  if (from) {
    sql += ' AND COALESCE(survey_date, DATE(created_at)) >= ?';
    params.push(from);
  }
  if (to) {
    sql += ' AND COALESCE(survey_date, DATE(created_at)) <= ?';
    params.push(to);
  }
  if (service) {
    sql += ' AND service = ?';
    params.push(service);
  }

  const [rows] = await pool.query(sql, params);
  return rows;
};

export const fetchServices = async () => {
  const [rows] = await pool.query('SELECT DISTINCT service FROM survey_responses ORDER BY service');
  return rows.map((row) => row.service);
};
