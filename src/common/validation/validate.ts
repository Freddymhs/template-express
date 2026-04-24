import type { RequestHandler } from 'express';
import { type ZodType, type ZodTypeDef, ZodError } from 'zod';
import { ValidationError, type ErrorDetail } from '../errors/index.js';

const formatZodError = (error: ZodError): ErrorDetail[] =>
  error.errors.map((e) => ({
    field: e.path.join('.'),
    message: e.message,
  }));

export const validateBody =
  <TOut, TDef extends ZodTypeDef = ZodTypeDef, TIn = TOut>(
    schema: ZodType<TOut, TDef, TIn>,
  ): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(
        new ValidationError('Validation failed', formatZodError(result.error)),
      );
      return;
    }
    req.body = result.data;
    next();
  };

export const validateQuery =
  <TOut, TDef extends ZodTypeDef = ZodTypeDef, TIn = TOut>(
    schema: ZodType<TOut, TDef, TIn>,
  ): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      next(
        new ValidationError('Validation failed', formatZodError(result.error)),
      );
      return;
    }
    res.locals['validatedQuery'] = result.data;
    next();
  };

export const validateGqlInput = <
  TOut,
  TDef extends ZodTypeDef = ZodTypeDef,
  TIn = TOut,
>(
  schema: ZodType<TOut, TDef, TIn>,
  data: unknown,
): TOut => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ValidationError(
      'Validation failed',
      formatZodError(result.error),
    );
  }
  return result.data;
};
