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
