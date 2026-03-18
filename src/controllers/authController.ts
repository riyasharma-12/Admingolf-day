import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "http-status-codes";
import { authService } from "@/services/authService";
import { ApiResponse } from "@/utils/response";
import type { AuthRequest } from '@/middleware/auth';
import { requireAuth } from "@/middleware/requireAuth";

// ─── Register ─────────────────────────────────────────────────────────────────

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.register(req.body);
    ApiResponse.success(res, result, "Registration successful", StatusCodes.CREATED, undefined, req);
  } catch (err) {
    next(err);
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.login(req.body);
    ApiResponse.success(res, result, "Login successful", StatusCodes.OK, undefined, req);
  } catch (err) {
    next(err);
  }
};

// ─── Verify OTP ───────────────────────────────────────────────────────────────

export const verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.verifyOtp(req.body);
    ApiResponse.success(res, result, "OTP verified", StatusCodes.OK, undefined, req);
  } catch (err) {
    next(err);
  }
};

// ─── Approve Account (Admin only) ─────────────────────────────────────────────

// export const approveAccount = async ( req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
//   try {
//     // userId can come from route param OR request body — support both
//     const userId = req.params.userId ?? req.body.userId;
//     const adminUserId = req.user?.id; // populated by passport JWT middleware

//     const result = await authService.approveAccount({ userId }, adminUserId);
//     ApiResponse.success(res, result, "Account approved", StatusCodes.OK, undefined, req);
//   } catch (err) {
//     next(err);
//   }
// };

export const approveAccount = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.params.userId ?? req.body.userId;

    // ✅ enforce auth + get typed user
    const user = requireAuth(req);
    const adminUserId = user.id;

    const result = await authService.approveAccount(
      { userId },
      adminUserId
    );

    ApiResponse.success(
      res,
      result,
      "Account approved",
      StatusCodes.OK,
      undefined,
      req
    );
  } catch (err) {
    next(err);
  }
};