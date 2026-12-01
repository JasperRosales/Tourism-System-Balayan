import express from 'express';
import * as surveyAnalyticsController from '../Controllers/surveyAnalyticsController.js';
import { requireAuth, requireRole } from '../Middleware/auth.js';

const surveyAnalyticsRouter = express.Router();

surveyAnalyticsRouter.get(
  '/survey-summary',
  requireAuth,
  requireRole('Admin', 'Staff'),
  surveyAnalyticsController.getSurveySummary
);

export default surveyAnalyticsRouter;
