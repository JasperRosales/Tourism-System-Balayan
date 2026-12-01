import express from 'express';
import * as surveyResultController from '../Controllers/surveyResultController.js';
import { requireAuth, requireRole } from '../Middleware/auth.js';

const surveyResultRouter = express.Router();

surveyResultRouter.get(
  '/survey-results',
  requireAuth,
  requireRole('Admin', 'Staff'),
  surveyResultController.getSurveyResults
);

export default surveyResultRouter;
