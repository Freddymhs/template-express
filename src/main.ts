import { createApp } from './app.js';
import { env } from '@config/index.js';
import { connectPrisma, disconnectPrisma } from '@database/index.js';
import { logger } from '@common/index.js';

const main = async () => {
  await connectPrisma();
  logger.info('Database connected');

  const { app, apolloServer } = await createApp();

  const httpServer = app.listen(env.port, '0.0.0.0', () => {
    logger.info(`Server running on port ${env.port}`);
    logger.info(`REST:    http://localhost:${env.port}/api/v1`);
    logger.info(`GraphQL: http://localhost:${env.port}/graphql`);
    logger.info(`Docs:    http://localhost:${env.port}/docs`);
    logger.info(`Health:  http://localhost:${env.port}/health`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received — shutting down`);
    httpServer.close(async () => {
      await apolloServer.stop();
      await disconnectPrisma();
      logger.info('Shutdown complete');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
};

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
