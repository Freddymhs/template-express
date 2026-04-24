import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: 'src/**/*.graphql',
  generates: {
    'src/generated/graphql.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        contextType: '../common/graphql/context.js#ApolloContext',
        useIndexSignature: true,
        scalars: {
          DateTime: 'Date',
        },
      },
    },
  },
};

export default config;
