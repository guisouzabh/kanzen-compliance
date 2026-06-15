import { Router } from 'express';
import {
  forgotPassword,
  login,
  registrarUsuario,
  resetPassword,
  verifyResetCode
} from '../controllers/authController';

const router = Router();

router.post('/auth/register', registrarUsuario);
router.post('/auth/login', login);
router.post('/auth/forgot-password', forgotPassword);
router.post('/auth/verify-reset-code', verifyResetCode);
router.post('/auth/reset-password', resetPassword);

export default router;
