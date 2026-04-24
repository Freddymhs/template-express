import type { Request } from 'express';
import type { ErrorDetail } from '../errors/index.js';

export interface ResponseMeta {
  timestamp: string;
  path: string;
}

export interface PaginatedMeta extends ResponseMeta {
  total: number;
  offset: number;
  limit: number;
}

export interface SuccessResponse<T> {
  statusCode: number;
  data: T;
  meta: ResponseMeta;
}

export interface PaginatedResponse<T> {
  statusCode: number;
  data: T[];
  meta: PaginatedMeta;
}

export interface ErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  details?: ErrorDetail[];
  meta: ResponseMeta;
}

const buildMeta = (req: Request): ResponseMeta => ({
  timestamp: new Date().toISOString(),
  path: req.originalUrl,
});

export const wrapSuccess = <T>(
  data: T,
  req: Request,
  statusCode = 200,
): SuccessResponse<T> => ({
  statusCode,
  data,
  meta: buildMeta(req),
});

export const wrapPaginated = <T>(
  data: T[],
  total: number,
  query: { offset: number; limit: number },
  req: Request,
): PaginatedResponse<T> => ({
  statusCode: 200,
  data,
  meta: {
    ...buildMeta(req),
    total,
    offset: query.offset,
    limit: query.limit,
  },
});

export const buildErrorEnvelope = (
  statusCode: number,
  error: string,
  message: string,
  req: Request,
  details?: ErrorDetail[],
): ErrorResponse => ({
  statusCode,
  error,
  message,
  ...(details && { details }),
  meta: buildMeta(req),
});
