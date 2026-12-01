import { Router } from 'express';
import { requireAuth, requireRole } from '../Middleware/auth.js';
import * as C from '../Controllers/surveyLinkController.js';

const router = Router();
router.use(requireAuth, requireRole('Admin', 'Staff'));

router.get('/office', C.forOffice);
router.get('/appointments/:reference', C.forAppointment);

export default router;