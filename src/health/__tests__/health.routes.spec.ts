import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { healthRouter } from '../health.routes.js';

vi.mock('@database/index.js', () => ({
  isPrismaHealthy: vi.fn().mockResolvedValue(true),
}));

const { isPrismaHealthy } = await import('@database/index.js');
const mockedIsHealthy = vi.mocked(isPrismaHealthy);

const app = express();
app.use('/health', healthRouter);

describe('GET /health', () => {
  it('returns ok when database is healthy', async () => {
    mockedIsHealthy.mockResolvedValue(true);

    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('connected');
    expect(res.body.uptime).toBeDefined();
    expect(res.body.timestamp).toBeDefined();
  });

  it('returns degraded when database is down', async () => {
    mockedIsHealthy.mockResolvedValue(false);

    const res = await request(app).get('/health');

    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.db).toBe('disconnected');
  });
});
