import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotFoundError } from '@common/index.js';

const MOCK_EXAMPLE = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Test Example',
  description: 'A test description',
  active: true,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const mockRepository = {
  findById: vi.fn(),
  findAll: vi.fn(),
  count: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
};

vi.mock('../example.repository.js', () => ({
  exampleRepository: mockRepository,
}));

const { exampleService } = await import('../example.service.js');

describe('ExampleService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('findAll', () => {
    it('returns paginated data with total', async () => {
      mockRepository.findAll.mockResolvedValue([MOCK_EXAMPLE]);
      mockRepository.count.mockResolvedValue(1);

      const result = await exampleService.findAll(0, 20);

      expect(result).toEqual({ data: [MOCK_EXAMPLE], total: 1 });
      expect(mockRepository.findAll).toHaveBeenCalledWith({
        skip: 0,
        take: 20,
      });
    });
  });

  describe('findOne', () => {
    it('returns the example when found', async () => {
      mockRepository.findById.mockResolvedValue(MOCK_EXAMPLE);

      const result = await exampleService.findOne(MOCK_EXAMPLE.id);

      expect(result).toEqual(MOCK_EXAMPLE);
    });

    it('throws NotFoundError when not found', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(exampleService.findOne('nonexistent')).rejects.toThrow(
        NotFoundError,
      );
    });
  });

  describe('create', () => {
    it('creates and returns the example', async () => {
      const dto = { name: 'New', description: 'Desc', active: true };
      mockRepository.create.mockResolvedValue({ ...MOCK_EXAMPLE, ...dto });

      const result = await exampleService.create(dto);

      expect(result.name).toBe('New');
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('updates and returns the example', async () => {
      const dto = { name: 'Updated' };
      mockRepository.findById.mockResolvedValue(MOCK_EXAMPLE);
      mockRepository.update.mockResolvedValue({ ...MOCK_EXAMPLE, ...dto });

      const result = await exampleService.update(MOCK_EXAMPLE.id, dto);

      expect(result.name).toBe('Updated');
    });

    it('throws NotFoundError if example does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(
        exampleService.update('nonexistent', { name: 'X' }),
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe('remove', () => {
    it('removes the example', async () => {
      mockRepository.findById.mockResolvedValue(MOCK_EXAMPLE);
      mockRepository.remove.mockResolvedValue(MOCK_EXAMPLE);

      const result = await exampleService.remove(MOCK_EXAMPLE.id);

      expect(result).toEqual(MOCK_EXAMPLE);
    });

    it('throws NotFoundError if example does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(exampleService.remove('nonexistent')).rejects.toThrow(
        NotFoundError,
      );
    });
  });
});
