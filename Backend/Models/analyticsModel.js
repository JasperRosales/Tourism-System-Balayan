import { pool } from '../Config/db.js';

export const countByStatus = async (from, to) =>
  (await pool.query(
    `SELECT status, COUNT(*) AS c
     FROM appointments
     WHERE date BETWEEN ? AND ?
     GROUP BY status`,
    [from, to]
  ))[0];

const exclusion = (excluded, column = 'status') => (excluded.length ? ` AND ${column} NOT IN (?)` : '');
const params = (from, to, excluded) => (excluded.length ? [from, to, excluded] : [from, to]);


export const countByDate = async (from, to, excluded = []) =>
  (await pool.query(
    `SELECT date, COUNT(*) AS c FROM appointments
     WHERE date BETWEEN ? AND ?${exclusion(excluded)}
     GROUP BY date ORDER BY date`,
    params(from, to, excluded)
  ))[0];


export const countByService = async (from, to, excluded = []) =>
  (await pool.query(
    `SELECT s.id, s.name, COUNT(*) AS c
     FROM appointments a JOIN services s ON s.id = a.service_id
     WHERE a.date BETWEEN ? AND ?${exclusion(excluded, 'a.status')}
     GROUP BY s.id, s.name ORDER BY c DESC, s.name`,
    params(from, to, excluded)
  ))[0];


export const countByTimeSlot = async (from, to, excluded = []) =>
  (await pool.query(
    `SELECT TIME_FORMAT(time, '%H:%i') AS slot, COUNT(*) AS c FROM appointments
     WHERE date BETWEEN ? AND ?${exclusion(excluded)}
     GROUP BY slot ORDER BY slot`,
    params(from, to, excluded)
  ))[0];
