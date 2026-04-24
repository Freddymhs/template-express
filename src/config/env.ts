import Joi from 'joi';

const schema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().required(),
  CORS_ORIGINS: Joi.string().default('http://localhost:3001'),
  PINO_LOG_LEVEL: Joi.string()
    .valid('trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent')
    .default('info'),
  RATE_LIMIT_WINDOW_MS: Joi.number().default(60_000),
  RATE_LIMIT_MAX: Joi.number().default(100),
}).options({ abortEarly: false, allowUnknown: true });

const { error, value } = schema.validate(process.env);

if (error) {
  console.error('Config validation error:', error.message);
  process.exit(1);
}

export const env = {
  nodeEnv: value.NODE_ENV as 'development' | 'production' | 'test',
  port: value.PORT as number,
  databaseUrl: value.DATABASE_URL as string,
  corsOrigins: (value.CORS_ORIGINS as string)
    .split(',')
    .map((s: string) => s.trim()),
  pinoLogLevel: value.PINO_LOG_LEVEL as string,
  rateLimitWindowMs: value.RATE_LIMIT_WINDOW_MS as number,
  rateLimitMax: value.RATE_LIMIT_MAX as number,
} as const;
