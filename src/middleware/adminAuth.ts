import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { authenticate } from './auth';
import type { AuthRequest } from './auth';
import prisma from '@/config/database';
import { ApiResponse } from '@/utils/response';

/**
 * Middleware to check if user is an admin
 * Must be used after authenticate middleware
 */
export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user) {
    ApiResponse.error(res, 'auth.authenticationRequired', StatusCodes.UNAUTHORIZED, undefined, undefined, req);
    return;
  }

  try {
    // Check if user has admin role
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { role: true },
    });

    if (!user || user.role !== 'ADMIN') {
      ApiResponse.error(res, 'auth.unauthorized', StatusCodes.FORBIDDEN, undefined, undefined, req);
      return;
    }

    next();
  } catch (error) {
    ApiResponse.error(res, 'auth.authorizationFailed', StatusCodes.INTERNAL_SERVER_ERROR, undefined, undefined, req);
  }
};

/**
 * Combined middleware: authenticate + requireAdmin
 */
export const authenticateAdmin = [authenticate, requireAdmin];

