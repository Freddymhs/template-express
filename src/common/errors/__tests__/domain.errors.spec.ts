import { describe, it, expect } from 'vitest';
import {
  DomainError,
  NotFoundError,
  ValidationError,
  ConflictError,
  ExternalAPIError,
} from '../domain.errors.js';

describe('DomainError hierarchy', () => {
  it('creates a base DomainError with defaults', () => {
    const error = new DomainError('TEST', 'test message');

    expect(error.code).toBe('TEST');
    expect(error.message).toBe('test message');
    expect(error.httpStatus).toBe(500);
    expect(error.details).toBeUndefined();
    expect(error).toBeInstanceOf(Error);
  });

  it('creates a DomainError with details', () => {
    const details = [{ field: 'name', message: 'required' }];
    const error = new DomainError('TEST', 'test', 400, details);

    expect(error.details).toEqual(details);
  });

  it('creates NotFoundError with 404', () => {
    const error = new NotFoundError('User');

    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('User no encontrado');
    expect(error.httpStatus).toBe(404);
    expect(error).toBeInstanceOf(DomainError);
  });

  it('creates ValidationError with 400 and details', () => {
    const details = [{ field: 'email', message: 'invalid' }];
    const error = new ValidationError('Validation failed', details);

    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.httpStatus).toBe(400);
    expect(error.details).toEqual(details);
  });

  it('creates ConflictError with 409', () => {
    const error = new ConflictError('Already exists');

    expect(error.code).toBe('CONFLICT');
    expect(error.httpStatus).toBe(409);
  });

  it('creates ExternalAPIError with 502', () => {
    const error = new ExternalAPIError();

    expect(error.code).toBe('EXTERNAL_API_ERROR');
    expect(error.httpStatus).toBe(502);
    expect(error.message).toBe('External API error');
  });
});
