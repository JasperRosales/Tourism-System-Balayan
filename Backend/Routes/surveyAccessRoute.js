import { Router } from 'express';
import * as C from '../Controllers/surveyLinkController.js';

// 2.1.2 Public routes (walang login)
const router = Router();
router.get('/', C.forOffice);      // plain /survey link (walang token)
router.post('/verify', C.verify);  // reference number -> token (appointment Completed o walk-in)
router.get('/:token', C.resolve);  // resolve ng na-scan na QR

export default router;