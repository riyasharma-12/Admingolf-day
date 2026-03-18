import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodSchema, ZodError } from 'zod';

// Express 5.x compatible validator middleware
export const validate = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validated = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Replace request data with validated data (includes transformations like trim, toLowerCase, etc.)
      req.body = validated.body || req.body;
      // Note: req.query and req.params are read-only in Express 5.x, so we only update body
      // Query and params validation still works, but we can't mutate them
      if (validated.query) {
        Object.assign(req.query, validated.query);
      }
      if (validated.params) {
        Object.assign(req.params, validated.params);
      }

      next();
    } catch (error) {
      // Handle Zod validation errors
      if (error instanceof ZodError) {
        // const errors = error.errors.map((err) => ({
        //   field: err.path.join('.'),
        //   message: err.message,
        // }));
        const firstError = error.errors[0];


        const t = req.t || ((key: string) => key);
        const language = req.language || process.env.DEFAULT_LOCALE || 'en';

        res.status(StatusCodes.BAD_REQUEST).json({
          status: 'error',
          statusCode: StatusCodes.BAD_REQUEST,
          message: firstError.message,
          // data: { errors },
          // meta: {
          //   timestamp: new Date().toISOString(),
          //   version: process.env.API_VERSION || 'v1',
          //   language,
          // },
        });
        return;
      }

      // Express 5.x will automatically catch and pass other errors to error handler
      next(error);
    }
  };
};
