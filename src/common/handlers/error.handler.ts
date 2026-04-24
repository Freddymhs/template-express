import type { ErrorRequestHandler } from 'express';
import { DomainError } from '../errors/index.js';
import { buildErrorEnvelope } from '../types/index.js';
import { logger } from '../middleware/index.js';
import { env } from '@config/index.js';

export const globalErrorHandler: ErrorRequestHandler = (
  err: unknown,
  req,
  res,
  _next,
) => {
  if (err instanceof DomainError) {
    if (err.httpStatus >= 500) {
      logger.error(err, err.message);
    }

    res
      .status(err.httpStatus)
      .json(
        buildErrorEnvelope(
          err.httpStatus,
          err.code,
          err.message,
          req,
          err.details,
        ),
      );
    return;
  }

  logger.error(err, 'Unhandled error');

  const isProduction = env.nodeEnv === 'production';
  const message = isProduction
    ? 'Internal server error'
    : ((err as Error).message ?? 'Internal server error');

  res.status(500).json(buildErrorEnvelope(500, 'INTERNAL_ERROR', message, req));
};
