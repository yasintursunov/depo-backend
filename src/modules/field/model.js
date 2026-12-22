import { z } from 'zod';

export const id = z.uuid();
export const field = z.strictObject({
  id: id.optional(),
  title: z.string().trim().min(1).max(150),
  kind: z.enum(['singleline', 'multiline', 'number', 'doc', 'bool']),
  description: z.string().max(2000).nullish(),
  show_in_table: z.boolean().optional(),
  position: z.number().int().nonnegative().optional(),
});
