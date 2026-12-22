import { z } from 'zod';

export const id = z.uuid();
export const tag = z.strictObject({ value: z.string().trim().min(1).max(80) });
export const prefix = z.string().trim().max(80).optional();
