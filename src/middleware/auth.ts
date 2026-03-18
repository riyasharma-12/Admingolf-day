// import { Request, Response, NextFunction } from 'express';
// import { StatusCodes } from 'http-status-codes';
// import jwt from 'jsonwebtoken';
// import prisma from '@/config/database';
// import { ApiResponse } from '@/utils/response';

// export interface AuthRequest extends Request {
//   user?: {
//     id: string;
//     email: string;
//   };
// }

// // Type guard to help with Express 5.x compatibility
// declare module 'express-serve-static-core' {
//   interface Request {
//     user?: {
//       id: string;
//       email: string;
//     };
//   }
// }

// // Express 5.x automatically catches async errors
// export const authenticate = async (
//   req: AuthRequest,
//   res: Response,
//   next: NextFunction
// ): Promise<void> => {
//   const token = req.headers.authorization?.replace('Bearer ', '');

//   if (!token) {
//     ApiResponse.error(res, 'auth.authenticationRequired', StatusCodes.UNAUTHORIZED, undefined, undefined, req);
//     return;
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET || '') as {
//       userId: string;
//       email: string;
//     };

//     // First check if it's a regular user
//     let user = await prisma.user.findUnique({
//       where: { id: decoded.userId },
//       select: { id: true, email: true },
//     });

//     // User not found
//     if (!user) {
//         ApiResponse.error(res, 'auth.userNotFound', StatusCodes.UNAUTHORIZED, undefined, undefined, req);
//       return;
//     }

//     req.user = {
//       id: user.id,
//       email: user.email || '',
//     };

//     next();
//   } catch (error) {
//     // JWT verification errors are caught here
//     ApiResponse.error(res, 'auth.invalidToken', StatusCodes.UNAUTHORIZED, undefined, undefined, req);
//   }
// };

// /**
//  * Optional authentication middleware
//  * Attempts to authenticate user if token is present, but doesn't fail if token is missing
//  * Sets req.user only if authentication succeeds
//  */
// export const optionalAuthenticate = async (
//   req: AuthRequest,
//   res: Response,
//   next: NextFunction
// ): Promise<void> => {
//   const token = req.headers.authorization?.replace('Bearer ', '');

//   if (!token) {
//     // No token provided - continue without setting req.user
//     next();
//     return;
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET || '') as {
//       userId: string;
//       email: string;
//     };

//     // First check if it's a regular user
//     let user = await prisma.user.findUnique({
//       where: { id: decoded.userId },
//       select: { id: true, email: true },
//       });

//     if (user) {
//       req.user = {
//         id: user.id,
//         email: user.email || '',
//       };
//     }

//     next();
//   } catch (error) {
//     // Token is invalid - continue without setting req.user (don't fail the request)
//     next();
//   }
// };

// middleware/auth.ts


// middleware/auth.ts
import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { AppError } from "@/middleware/errorHandler";

// Extend Request with user
export interface AuthRequest extends Request {
  user?: { id: string };
}

interface TokenPayload extends JwtPayload {
  userId: string;
}

// ✅ Correct middleware typing
export const authenticate: RequestHandler = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) throw new AppError("Authorization header missing", 401);
    if (!authHeader.startsWith("Bearer ")) throw new AppError("Invalid authorization format", 401);

    const token = authHeader.split(" ")[1];
    if (!token) throw new AppError("Token not provided", 401);

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;

    // ✅ Assert req as AuthRequest
    (req as AuthRequest).user = { id: decoded.userId };

    next();
  } catch (error: any) {
    if (error.name === "TokenExpiredError") return next(new AppError("Token expired, please login again", 401));
    if (error.name === "JsonWebTokenError") return next(new AppError("Invalid token", 401));

    return next(new AppError("Authentication failed", 401));
  }
};