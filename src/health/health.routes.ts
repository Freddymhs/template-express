import { Router, type Router as RouterType } from 'express';
import { isPrismaHealthy } from '@database/index.js';

const router: RouterType = Router();

router.get('/', async (_req, res) => {
  const dbHealthy = await isPrismaHealthy();

  res.status(dbHealthy ? 200 : 503).json({
    status: dbHealthy ? 'ok' : 'degraded',
    db: dbHealthy ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

export { router as healthRouter };
