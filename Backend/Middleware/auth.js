import jwt from 'jsonwebtoken';

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Backend: verifies the Bearer JWT; returns 401 when missing or expired
// TODO [Breakdown 1.3.1]: the token is trusted for 8h without re-checking admins.active in the database, so a deactivated account keeps access until the token expires. Also fail fast at startup if JWT_SECRET is not set.
export const requireAuth = (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please log in.' });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
};

// [Breakdown 1.3.1] Implement personnel authentication and role-based access
// Backend: role-based access: returns 403 when the role is not allowed
// TODO [Breakdown 1.3.1]: final role list/permissions are to be confirmed with the client (currently Admin and Staff).
export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.admin?.role)
    ? next()
    : res.status(403).json({ message: 'You do not have permission to do that.' });

export const requireServicesAccess = (req, res, next) =>
  requireAuth(req, res, () =>
    req.admin?.scope === 'services:manage'
      ? next()
      : res.status(403).json({ message: 'Services & Availability verification is required.' })
  );
