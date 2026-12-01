import { Router } from 'express';
import * as C from '../Controllers/surveySubmissionController.js';
import { forOffice } from '../Controllers/surveyLinkController.js';

const router = Router();

// Public: ang QR code ng opisina para sa home page (walang login)
router.get('/qr', forOffice);

// Public: client submits the CSM form
router.post('/', C.create);

export default router;