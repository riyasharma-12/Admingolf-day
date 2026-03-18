import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import logger from '@/utils/logger';
import { ApiResponse } from '@/utils/response';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  messageKey?: string; // i18n message key

  constructor(
    message: string,
    statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
    messageKey?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.messageKey = messageKey || message; // Use messageKey if provided, otherwise use message as key
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Express 5.x has better async error handling
  // Errors from async routes are automatically caught
  if (err instanceof AppError) {
    ApiResponse.error(res, err.messageKey || err.message, err.statusCode, undefined, undefined, req);
    return;
  }

  logger.error('Unhandled error:', err);

  // In Express 5.x, we can rely on better error propagation
  const statusCode = (err as any).statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  const messageKey = process.env.NODE_ENV === 'production' 
    ? 'error.internalServer' 
    : (err.message || 'error.generic');

  ApiResponse.error(res, messageKey, statusCode, undefined, {
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  }, req);
};

