import type { RequestHandler } from 'express';
import { buildErrorEnvelope } from '../types/index.js';

export const notFoundHandler: RequestHandler = (req, res) => {
  res
    .status(404)
    .json(buildErrorEnvelope(404, 'NOT_FOUND', 'Route not found', req));
};
