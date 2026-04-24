import { z } from 'zod';

export const CreateExampleSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  active: z.boolean().optional().default(true),
});

export type CreateExampleInput = z.infer<typeof CreateExampleSchema>;
