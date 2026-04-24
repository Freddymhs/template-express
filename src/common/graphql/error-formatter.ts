import type { GraphQLFormattedError } from 'graphql';
import { DomainError } from '../errors/index.js';
import { logger } from '../middleware/index.js';
import { env } from '@config/index.js';

export const formatGraphQLError = (
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError => {
  const originalError =
    error instanceof Error && 'originalError' in error
      ? (error as Error & { originalError: unknown }).originalError
      : error;

  if (originalError instanceof DomainError) {
    return {
      ...formattedError,
      message: originalError.message,
      extensions: {
        code: originalError.code,
        httpStatus: originalError.httpStatus,
        ...(originalError.details && { details: originalError.details }),
      },
    };
  }

  logger.error(error, 'Unhandled GraphQL error');

  const isProduction = env.nodeEnv === 'production';

  return {
    ...formattedError,
    message: isProduction ? 'Internal server error' : formattedError.message,
    extensions: {
      code: 'INTERNAL_ERROR',
    },
  };
};
