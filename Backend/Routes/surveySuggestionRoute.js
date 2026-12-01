import express from 'express';
import * as surveySuggestionController from '../Controllers/surveySuggestionController.js';
import { requireAuth, requireRole } from '../Middleware/auth.js';

const surveySuggestionRouter = express.Router();

surveySuggestionRouter.get(
  '/survey-suggestions',
  requireAuth,
  requireRole('Admin', 'Staff'),
  surveySuggestionController.getSuggestions
);

export default surveySuggestionRouter;
