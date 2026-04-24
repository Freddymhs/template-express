import { Router, type Router as RouterType } from 'express';
import { exampleService } from './example.service.js';
import {
  CreateExampleSchema,
  UpdateExampleSchema,
  PaginationSchema,
} from './dto/index.js';
import type { PaginationQuery } from './dto/index.js';
import {
  validateBody,
  validateQuery,
  wrapSuccess,
  wrapPaginated,
} from '@common/index.js';

const router: RouterType = Router();

/**
 * @openapi
 * /api/v1/examples:
 *   get:
 *     tags: [Example]
 *     summary: List examples with pagination
 *     parameters:
 *       - in: query
 *         name: offset
 *         schema: { type: integer, default: 0, minimum: 0 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20, minimum: 1, maximum: 100 }
 *     responses:
 *       200:
 *         description: Paginated list of examples
 */
router.get('/', validateQuery(PaginationSchema), async (req, res, next) => {
  try {
    const { offset, limit } = res.locals['validatedQuery'] as PaginationQuery;
    const result = await exampleService.findAll(offset, limit);
    res.json(wrapPaginated(result.data, result.total, { offset, limit }, req));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/v1/examples/{id}:
 *   get:
 *     tags: [Example]
 *     summary: Get example by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Example found }
 *       404: { description: Example not found }
 */
router.get('/:id', async (req, res, next) => {
  try {
    const example = await exampleService.findOne(req.params['id'] as string);
    res.json(wrapSuccess(example, req));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/v1/examples:
 *   post:
 *     tags: [Example]
 *     summary: Create a new example
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, minLength: 1, maxLength: 255 }
 *               description: { type: string, maxLength: 1000 }
 *               active: { type: boolean, default: true }
 *     responses:
 *       201: { description: Example created }
 *       400: { description: Validation error }
 */
router.post('/', validateBody(CreateExampleSchema), async (req, res, next) => {
  try {
    const example = await exampleService.create(req.body);
    res.status(201).json(wrapSuccess(example, req, 201));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/v1/examples/{id}:
 *   put:
 *     tags: [Example]
 *     summary: Update an example
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, minLength: 1, maxLength: 255 }
 *               description: { type: string, maxLength: 1000 }
 *               active: { type: boolean }
 *     responses:
 *       200: { description: Example updated }
 *       404: { description: Example not found }
 */
router.put(
  '/:id',
  validateBody(UpdateExampleSchema),
  async (req, res, next) => {
    try {
      const example = await exampleService.update(
        req.params['id'] as string,
        req.body,
      );
      res.json(wrapSuccess(example, req));
    } catch (err) {
      next(err);
    }
  },
);

/**
 * @openapi
 * /api/v1/examples/{id}:
 *   delete:
 *     tags: [Example]
 *     summary: Delete an example
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204: { description: Example deleted }
 *       404: { description: Example not found }
 */
router.delete('/:id', async (req, res, next) => {
  try {
    await exampleService.remove(req.params['id'] as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export { router as exampleRouter };
