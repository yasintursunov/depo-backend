import { z } from 'zod';

export const id = z.uuid();
export const create = z.strictObject({
  custom_id: z.string().trim().min(1).max(1024).nullish(),
  values: z.record(z.string(), z.unknown()).optional(),
});
export const update = create
  .extend({ version: z.number().int().positive().optional() })
  .refine((v) => v.values !== undefined || v.custom_id !== undefined);
export const search = z.string().trim().max(200).optional();
