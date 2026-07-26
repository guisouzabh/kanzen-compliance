import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/authMiddleware';
import {
  obterOnboarding,
  salvarProgressoOnboarding,
  concluirOnboarding
} from '../controllers/empresaOnboardingController';

const router = Router();

router.use(authMiddleware);

router.get('/onboarding', asyncHandler(obterOnboarding));
router.put('/onboarding', asyncHandler(salvarProgressoOnboarding));
router.post('/onboarding/concluir', asyncHandler(concluirOnboarding));

export default router;
