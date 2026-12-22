import { z } from 'zod';

export const post = z.strictObject({ body: z.string().trim().min(1).max(10000) });
