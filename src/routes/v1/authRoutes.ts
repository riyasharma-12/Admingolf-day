// import { Router, Request, Response } from 'express';
// import * as authController from '@/controllers/authController';
// import { authenticate } from '@/middleware/auth';
// import { authLimiter } from '@/middleware/rateLimiter';
// import { validate } from '@/middleware/validator';
// import passport from 'passport';
// import { googleStrategy, appleStrategy } from '@/config/passport';
// import { ApiResponse } from '@/utils/response';
// import {
//   registerSchema,
//   loginSchema,
//   forgotPasswordSchema,
//   resetPasswordSchema,
//   updateProfileSchema,
//   refreshTokenSchema,
//   verifyOTPSchema,
//   userLoginSchema,
//   resendOTPSchema,
//   changePasswordSchema,
//   createSubadminSchema,
//   getSubadminSchema
// } from '@/validators/authValidators';

// passport.use(googleStrategy);
// passport.use(appleStrategy);

// const router = Router();

// // Apply strict rate limiting to authentication endpoints
// router.post('/register', authLimiter, validate(registerSchema), authController.register);
// router.post('/verify-otp', authLimiter, validate(verifyOTPSchema), authController.verifyOtp);
// router.post('/resend-otp', authLimiter, validate(resendOTPSchema), authController.resendOtp);
// router.post('/login', authLimiter, validate(loginSchema), authController.login);
// router.post('/user-login', authLimiter, validate(userLoginSchema), authController.userLogin);
// router.post('/refresh', authLimiter, validate(refreshTokenSchema), authController.refreshToken);
// router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
// router.post('/reset-password', authLimiter, validate(resetPasswordSchema), authController.resetPassword);
// router.get('/me', authenticate, authController.getMe);
// router.get('/profile', authenticate, authController.getProfile);
// router.put('/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);
// router.put('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);


// // Google OAuth..
// router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
// router.get(
//   '/google/callback',
//   passport.authenticate('google', { session: false }),
//   async (req: Request, res: Response) => {
//     const user = (req as any).user;
//     if (!user) {
//       return res.status(401).json({ success: false, error: 'Authentication failed' });
//     }
//     const authService = (await import('@/services/authService')).default;
//     const token = authService.generateToken(user.id, user.email);
//     const refreshToken = authService.generateRefreshToken(user.id);
//     const prisma = (await import('@/config/database')).default;
//     await prisma.refreshToken.create({
//       data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
//     });
//     const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
//     res.redirect(`${frontendUrl}/auth/callback?token=${token}&refreshToken=${refreshToken}`);
//   }
// );

// // Apple OAuth
// router.post(
//   '/apple',
//   passport.authenticate('apple', { session: false }),
//   async (req: Request, res: Response) => {
//     const user = (req as any).user;
//     if (!user) {
//       return res.status(401).json({ success: false, error: 'Authentication failed' });
//     }
//     const authService = (await import('@/services/authService')).default;
//     const token = authService.generateToken(user.id, user.email);
//     const refreshToken = authService.generateRefreshToken(user.id);
//     const prisma = (await import('@/config/database')).default;
//     await prisma.refreshToken.create({
//       data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
//     });
//     ApiResponse.success(res, { user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, createdAt: user.createdAt }, token, refreshToken }, 'Apple authentication successful');
//   }
// );

// router.post('/create-subadmin', authenticate, validate(createSubadminSchema), authController.createSubadmin);
// router.get('/subadmins', authenticate, validate(getSubadminSchema), authController.getSubadmins);
// router.patch('/subadmin/:subadminId/reset-password', authenticate, authController.changeSubadminPassword);
// router.delete('/subadmin/:subadminId', authenticate, authController.deleteSubadmin);
// router.patch('/subadmin/:subadminId/update', authenticate, authController.updateSubadmin);

// export default router;

// routes/auth.routes.ts
// routes/auth.routes.ts

import { Router } from "express";
import * as authController from "@/controllers/authController";
import { authenticate } from "@/middleware/auth";
import { validate } from "@/middleware/validator";
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  approveAccountSchema,
} from "@/validators/authValidators";

const router = Router();

// Register
router.post("/register", validate(registerSchema), authController.register);

// Login
router.post("/login", validate(loginSchema), authController.login);

// Verify OTP
router.post("/verify-otp", validate(verifyOtpSchema), authController.verifyOtp);

// Approve school (admin)
// router.patch(
//   "/approve-school/:userId",
//   authenticate,
//   validate(approveAccountSchema),
//   authController.approveAccount
// );




export default router;