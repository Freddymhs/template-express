import type { Resolvers } from '@generated/graphql.js';
import { validateGqlInput } from '@common/index.js';
import { exampleService } from './example.service.js';
import {
  CreateExampleSchema,
  UpdateExampleSchema,
  PaginationSchema,
} from './dto/index.js';

export const exampleResolvers: Resolvers = {
  Query: {
    examples: async (_parent, args) => {
      const { offset, limit } = validateGqlInput(PaginationSchema, {
        offset: args.offset ?? 0,
        limit: args.limit ?? 20,
      });
      return exampleService.findAll(offset, limit);
    },
    example: async (_parent, { id }) => {
      return exampleService.findOne(id);
    },
  },
  Mutation: {
    createExample: async (_parent, { input }) => {
      const validated = validateGqlInput(CreateExampleSchema, input);
      return exampleService.create(validated);
    },
    updateExample: async (_parent, { id, input }) => {
      const validated = validateGqlInput(UpdateExampleSchema, input);
      return exampleService.update(id, validated);
    },
    deleteExample: async (_parent, { id }) => {
      await exampleService.remove(id);
      return true;
    },
  },
};
