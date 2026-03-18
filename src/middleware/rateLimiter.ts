import rateLimit from 'express-rate-limit';
import { StatusCodes } from 'http-status-codes';
import { ApiResponse } from '@/utils/response';

// General API rate limiter: 200 requests per 15 minutes
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  handler: (req, res) => {
    ApiResponse.error(res, 'api.errors.tooManyRequests', StatusCodes.TOO_MANY_REQUESTS, undefined, undefined, req);
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Stricter rate limiter for authentication routes: 100 requests per 15 minutes (configurable via AUTH_RATE_LIMIT_MAX)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '100', 10), // Limit each IP to 100 requests per windowMs (default)
  handler: (req, res) => {
    ApiResponse.error(res, 'api.errors.tooManyAuthAttempts', StatusCodes.TOO_MANY_REQUESTS, undefined, undefined, req);
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Moderate rate limiter: 20 requests per 15 minutes
export const moderateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per windowMs
  handler: (req, res) => {
    ApiResponse.error(res, 'api.errors.tooManyRequests', StatusCodes.TOO_MANY_REQUESTS, undefined, undefined, req);
  },
  standardHeaders: true,
  legacyHeaders: false,
});

