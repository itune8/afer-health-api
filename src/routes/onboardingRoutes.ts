import express from 'express';
import {
  completePersonalStep,
  completeProfessionalStep,
  completePreferencesStep,
  completeDocumentsStep,
  signAgreement,
  getOnboardingStatus,
  updateProfile,
} from '../controllers/onboardingController';
import { protect } from '../middleware/auth';

const router = express.Router();

// All onboarding routes require authentication
router.use(protect);

// Onboarding step routes
router.post('/personal', completePersonalStep as any);
router.post('/professional', completeProfessionalStep as any);
router.post('/preferences', completePreferencesStep as any);
router.post('/documents', completeDocumentsStep as any);
router.post('/agreement', signAgreement as any);

// Get onboarding status
router.get('/status', getOnboardingStatus as any);

// Update profile (general endpoint)
router.put('/profile', updateProfile as any);

export default router;