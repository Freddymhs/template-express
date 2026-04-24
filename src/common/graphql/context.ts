import type { Request, Response } from 'express';
import type { ExpressContextFunctionArgument } from '@apollo/server/express4';

export interface ApolloContext {
  req: Request;
  res: Response;
  requestId: string;
}

export const buildContext = async ({
  req,
  res,
}: ExpressContextFunctionArgument): Promise<ApolloContext> => ({
  req: req as unknown as Request,
  res: res as unknown as Response,
  requestId:
    (req.headers['x-request-id'] as string | undefined) ?? crypto.randomUUID(),
});
