import { Router } from 'express';
import { login, logout, me, refresh, register, updateProfile, forgotPassword, resetPassword, verifyEmail, resendVerificationEmail, listSessions, revokeSession } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { requireFields } from '../middleware/validate.js';

export const authRoutes = Router();

authRoutes.post('/register', requireFields(['name', 'email', 'password']), register);
authRoutes.post('/login', requireFields(['email', 'password']), login);
authRoutes.post('/refresh', requireFields(['refreshToken']), refresh);
authRoutes.post('/logout', protect, logout);
authRoutes.get('/me', protect, me);
authRoutes.put('/profile', protect, updateProfile);

authRoutes.post('/forgot-password', requireFields(['email']), forgotPassword);
authRoutes.post('/reset-password', requireFields(['token', 'password']), resetPassword);
authRoutes.get('/verify-email/:token', verifyEmail);
authRoutes.post('/resend-verification', protect, resendVerificationEmail);

authRoutes.get('/sessions', protect, listSessions);
authRoutes.delete('/sessions/:sessionId', protect, revokeSession);
