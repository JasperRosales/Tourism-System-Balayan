import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as A from '../Models/adminModel.js';
import { HttpError } from './appointmentService.js';

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Backend: checks username/password (bcrypt) and issues an 8-hour JWT containing id, role and name
// TODO [Breakdown 1.3.1]: no login rate limiting / lockout; add before going live.
export async function login(username, password) {
  const admin = await A.findByUsername(String(username || '').trim());
  const ok = admin && (await bcrypt.compare(String(password || ''), admin.password_hash));
  if (!ok) throw new HttpError(401, 'Incorrect username or password.');

  const token = jwt.sign(
    { id: admin.id, role: admin.role, name: admin.full_name },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
  return { token, admin: { id: admin.id, fullName: admin.full_name, username: admin.username, role: admin.role } };
}

export async function createServicesAccessToken(password, admin) {
  const passwordHash = process.env.SERVICES_ACCESS_PASSWORD_HASH;
  if (!passwordHash || !/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash)) {
    throw new HttpError(503, 'Services access password is not configured correctly on the server.');
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Services password must be at least 8 characters.');
  }

  if (!(await bcrypt.compare(password, passwordHash))) {
    throw new HttpError(401, 'Incorrect Services & Availability password.');
  }

  return jwt.sign(
    { id: admin.id, scope: 'services:manage' },
    process.env.JWT_SECRET,
    { expiresIn: '30m' }
  );
}
