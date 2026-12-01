import { Router } from 'express';
import * as C from '../Controllers/analyticsController.js';
import { requireAuth, requireRole } from '../Middleware/auth.js';

const router = Router();


router.get(
  '/appointment-summary',
  requireAuth,
  requireRole('Admin', 'Staff'),
  C.getAppointmentSummary
);


router.get(
  '/appointment-trends',
  requireAuth,
  requireRole('Admin', 'Staff'),
  C.getAppointmentTrends
);

export default router;
