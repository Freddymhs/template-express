import { z } from 'zod';
import { CreateExampleSchema } from './create-example.dto.js';

export const UpdateExampleSchema = CreateExampleSchema.partial();

export type UpdateExampleInput = z.infer<typeof UpdateExampleSchema>;
