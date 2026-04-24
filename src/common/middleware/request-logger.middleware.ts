import pino from 'pino';
import pinoHttp from 'pino-http';
import type { IncomingMessage } from 'node:http';
import { env } from '@config/index.js';

const isProduction = env.nodeEnv === 'production';

export const logger = pino({
  level: env.pinoLogLevel,
  ...(!isProduction && {
    transport: { target: 'pino-pretty', options: { colorize: true } },
  }),
});

const createHttpLogger = pinoHttp.default ?? pinoHttp;

export const httpLogger = createHttpLogger({
  logger,
  autoLogging: true,
  genReqId: (req: IncomingMessage) =>
    (req.headers['x-request-id'] as string | undefined) ?? crypto.randomUUID(),
});
