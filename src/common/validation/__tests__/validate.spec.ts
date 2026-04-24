import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import type { Request, Response } from 'express';
import { validateBody, validateQuery, validateGqlInput } from '../validate.js';
import { ValidationError } from '@common/errors/index.js';

const TestSchema = z.object({
  name: z.string().min(1),
  count: z.number().int().optional(),
});

const createMockReq = (overrides: Partial<Request> = {}): Request =>
  ({ body: {}, query: {}, ...overrides }) as Request;

const createMockRes = (): Response => ({ locals: {} }) as unknown as Response;

describe('validateBody', () => {
  it('passes valid body and replaces with parsed data', () => {
    const req = createMockReq({ body: { name: 'test' } });
    const next = vi.fn();

    validateBody(TestSchema)(req, createMockRes(), next);

    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ name: 'test' });
  });

  it('calls next with ValidationError on invalid body', () => {
    const req = createMockReq({ body: { name: '' } });
    const next = vi.fn();

    validateBody(TestSchema)(req, createMockRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(ValidationError));
    const error = next.mock.calls[0]![0] as ValidationError;
    expect(error.details).toBeDefined();
    expect(error.details!.length).toBeGreaterThan(0);
  });
});

describe('validateQuery', () => {
  const QuerySchema = z.object({
    offset: z.coerce.number().int().min(0).default(0),
  });

  it('passes valid query and stores parsed data in res.locals', () => {
    const req = createMockReq({
      query: { offset: '5' } as Record<string, string>,
    });
    const res = createMockRes();
    const next = vi.fn();

    validateQuery(QuerySchema)(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(res.locals['validatedQuery']).toEqual({ offset: 5 });
  });
});

describe('validateGqlInput', () => {
  it('returns parsed data on valid input', () => {
    const result = validateGqlInput(TestSchema, { name: 'hello', count: 3 });

    expect(result).toEqual({ name: 'hello', count: 3 });
  });

  it('throws ValidationError on invalid input', () => {
    expect(() => validateGqlInput(TestSchema, { name: '' })).toThrow(
      ValidationError,
    );
  });

  it('includes field details in the error', () => {
    try {
      validateGqlInput(TestSchema, { count: 'not a number' });
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      const validationErr = err as ValidationError;
      expect(validationErr.details).toBeDefined();
      expect(validationErr.details!.some((d) => d.field === 'name')).toBe(true);
    }
  });
});
