import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

const MOCK_EXAMPLE = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Test Example',
  description: 'A test description',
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

const { exampleRouter } = await import('../example.routes.js');
const { globalErrorHandler } =
  await import('@common/handlers/error.handler.js');

const app = express();
app.use(express.json());
app.use('/api/v1/examples', exampleRouter);
app.use(globalErrorHandler);

describe('Example REST Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/v1/examples', () => {
    it('returns paginated list with 200', async () => {
      mockService.findAll.mockResolvedValue({
        data: [MOCK_EXAMPLE],
        total: 1,
      });

      const res = await request(app).get('/api/v1/examples');

      expect(res.status).toBe(200);
      expect(res.body.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.meta.total).toBe(1);
      expect(res.body.meta.offset).toBe(0);
      expect(res.body.meta.limit).toBe(20);
    });

    it('accepts custom pagination params', async () => {
      mockService.findAll.mockResolvedValue({ data: [], total: 0 });

      await request(app).get('/api/v1/examples?offset=10&limit=5');

      expect(mockService.findAll).toHaveBeenCalledWith(10, 5);
    });

    it('returns 400 for invalid pagination', async () => {
      const res = await request(app).get('/api/v1/examples?limit=-1');

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('VALIDATION_ERROR');
      expect(res.body.details).toBeDefined();
    });
  });

  describe('GET /api/v1/examples/:id', () => {
    it('returns example with 200', async () => {
      mockService.findOne.mockResolvedValue(MOCK_EXAMPLE);

      const res = await request(app).get(`/api/v1/examples/${MOCK_EXAMPLE.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(MOCK_EXAMPLE.id);
    });

    it('returns 404 when not found', async () => {
      const { NotFoundError } = await import('@common/errors/domain.errors.js');
      mockService.findOne.mockRejectedValue(new NotFoundError('Example'));

      const res = await request(app).get('/api/v1/examples/nonexistent');

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('NOT_FOUND');
    });
  });

  describe('POST /api/v1/examples', () => {
    it('creates and returns 201', async () => {
      mockService.create.mockResolvedValue(MOCK_EXAMPLE);

      const res = await request(app)
        .post('/api/v1/examples')
        .send({ name: 'Test Example' });

      expect(res.status).toBe(201);
      expect(res.body.statusCode).toBe(201);
      expect(res.body.data.name).toBe('Test Example');
    });

    it('returns 400 for missing name', async () => {
      const res = await request(app).post('/api/v1/examples').send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('VALIDATION_ERROR');
    });

    it('returns 400 for empty name', async () => {
      const res = await request(app)
        .post('/api/v1/examples')
        .send({ name: '' });

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/v1/examples/:id', () => {
    it('updates and returns 200', async () => {
      mockService.update.mockResolvedValue({
        ...MOCK_EXAMPLE,
        name: 'Updated',
      });

      const res = await request(app)
        .put(`/api/v1/examples/${MOCK_EXAMPLE.id}`)
        .send({ name: 'Updated' });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Updated');
    });
  });

  describe('DELETE /api/v1/examples/:id', () => {
    it('deletes and returns 204', async () => {
      mockService.remove.mockResolvedValue(MOCK_EXAMPLE);

      const res = await request(app).delete(
        `/api/v1/examples/${MOCK_EXAMPLE.id}`,
      );

      expect(res.status).toBe(204);
    });
  });
});
