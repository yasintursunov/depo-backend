import { z } from 'zod';

export const create = z.strictObject({
  title: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100).optional(),
  description: z.string().max(10000).nullish(),
  image_url: z.url({ protocol: /^https?$/ }).nullish(),
  is_public: z.boolean().optional(),
});
export const update = create
  .partial()
  .extend({ version: z.number().int().positive().optional() })
  .refine((v) => Object.keys(v).some((k) => k !== 'version'));
