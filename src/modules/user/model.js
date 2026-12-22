import { z } from 'zod';

export const columns = 'id,google_id,name,email,role,blocked,created_at,updated_at';
export const id = z.uuid();
export const profile = z.strictObject({ name: z.string().trim().min(1).max(150) });
export const change = profile
  .extend({ role: z.enum(['admin', 'user']), blocked: z.boolean() })
  .partial()
  .refine((v) => Object.keys(v).length > 0);
