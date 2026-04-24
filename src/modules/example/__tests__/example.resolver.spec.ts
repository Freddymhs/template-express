import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ValidationError } from '@common/index.js';

const MOCK_EXAMPLE = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Test',
  description: null,
  active: true,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const mockService = {
  findAll: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
};

vi.mock('../example.service.js', () => ({
  exampleService: mockService,
}));

const { exampleResolvers } = await import('../example.resolver.js');

const resolvers = exampleResolvers as {
  Query: Record<
    string,
    (
      parent: unknown,
      args: Record<string, unknown>,
      ctx: unknown,
      info: unknown,
    ) => Promise<unknown>
  >;
  Mutation: Record<
    string,
    (
      parent: unknown,
      args: Record<string, unknown>,
      ctx: unknown,
      info: unknown,
    ) => Promise<unknown>
  >;
};

describe('Example GraphQL Resolvers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Query.examples', () => {
    it('returns paginated results with default params', async () => {
      mockService.findAll.mockResolvedValue({
        data: [MOCK_EXAMPLE],
        total: 1,
      });

      const result = await resolvers.Query['examples']!({}, {}, {}, {});

      expect(result).toEqual({ data: [MOCK_EXAMPLE], total: 1 });
      expect(mockService.findAll).toHaveBeenCalledWith(0, 20);
    });
  });

  describe('Query.example', () => {
    it('returns a single example by id', async () => {
      mockService.findOne.mockResolvedValue(MOCK_EXAMPLE);

      const result = await resolvers.Query['example']!(
        {},
        { id: MOCK_EXAMPLE.id },
        {},
        {},
      );

      expect(result).toEqual(MOCK_EXAMPLE);
    });
  });

  describe('Mutation.createExample', () => {
    it('creates with valid input', async () => {
      mockService.create.mockResolvedValue(MOCK_EXAMPLE);

      const result = await resolvers.Mutation['createExample']!(
        {},
        { input: { name: 'Test' } },
        {},
        {},
      );

      expect(result).toEqual(MOCK_EXAMPLE);
    });

    it('throws ValidationError with invalid input', async () => {
      await expect(
        resolvers.Mutation['createExample']!(
          {},
          { input: { name: '' } },
          {},
          {},
        ),
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('Mutation.updateExample', () => {
    it('updates with valid input', async () => {
      mockService.update.mockResolvedValue({
        ...MOCK_EXAMPLE,
        name: 'Updated',
      });

      const result = await resolvers.Mutation['updateExample']!(
        {},
        { id: MOCK_EXAMPLE.id, input: { name: 'Updated' } },
        {},
        {},
      );

      expect((result as typeof MOCK_EXAMPLE).name).toBe('Updated');
    });
  });

  describe('Mutation.deleteExample', () => {
    it('returns true on success', async () => {
      mockService.remove.mockResolvedValue(MOCK_EXAMPLE);

      const result = await resolvers.Mutation['deleteExample']!(
        {},
        { id: MOCK_EXAMPLE.id },
        {},
        {},
      );

      expect(result).toBe(true);
    });
  });
});
