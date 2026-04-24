import express, { type Express, type RequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { loadSchemaSync } from '@graphql-tools/load';
import { GraphQLFileLoader } from '@graphql-tools/graphql-file-loader';
import { mergeResolvers } from '@graphql-tools/merge';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { env } from '@config/index.js';
import {
  httpLogger,
  notFoundHandler,
  globalErrorHandler,
  buildContext,
  formatGraphQLError,
  scalarResolvers,
  type ApolloContext,
} from '@common/index.js';
import { healthRouter } from '@health/index.js';
import { exampleRouter, exampleResolvers } from '@modules/example/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const buildSwaggerSpec = () =>
  swaggerJsdoc({
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'template-express API',
        description:
          'API base de template-express para construir nuevos servicios',
        version: '1.0.0',
      },
      servers: [{ url: `http://localhost:${env.port}` }],
    },
    apis: [path.join(__dirname, 'modules/**/*.routes.{ts,js}')],
  });

export const createApp = async (): Promise<{
  app: Express;
  apolloServer: ApolloServer<ApolloContext>;
}> => {
  const typeDefs = loadSchemaSync(path.join(__dirname, '**/*.graphql'), {
    loaders: [new GraphQLFileLoader()],
  });

  const resolvers = mergeResolvers([scalarResolvers, exampleResolvers]);

  const apolloServer = new ApolloServer<ApolloContext>({
    typeDefs,
    resolvers,
    formatError: formatGraphQLError,
  });

  await apolloServer.start();

  const app = express();

  // Security
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    }),
  );

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Logging
  app.use(httpLogger);

  // Health (before rate limiter)
  app.use('/health', healthRouter);

  // Swagger docs
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(buildSwaggerSpec()));

  // Rate limiting — applies to all API surfaces (REST + GraphQL), not health nor docs
  const limiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);
  app.use('/graphql', limiter);

  // REST routes
  app.use('/api/v1/examples', exampleRouter);

  // GraphQL — cast needed because Apollo's Express 4 types don't align with Express 5
  app.use(
    '/graphql',
    expressMiddleware(apolloServer, {
      context: buildContext,
    }) as unknown as RequestHandler,
  );

  // 404 + error handler (must be last)
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return { app, apolloServer };
};
