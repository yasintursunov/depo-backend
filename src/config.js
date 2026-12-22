import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });
const url = z.url({ protocol: /^https?$/ });
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8000),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  SUPABASE_URL: url,
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().min(1),
  GOOGLE_CLIENT_ID: z.string().trim().min(1),
  GOOGLE_CLIENT_SECRET: z.string().trim().min(1),
  GOOGLE_CALLBACK_URL: url,
  FRONTEND_URL: url.default('http://localhost:3000'),
  FRONTEND_CALLBACK_URL: url.optional(),
  SESSION_SECRET: z.string().min(32),
});
const result = schema.safeParse(process.env);
if (!result.success)
  throw new Error('Check .env: ' + result.error.issues.map((i) => i.path.join('.')).join(', '));
export const config = result.data;
export const production = config.NODE_ENV === 'production';
export const origin = new URL(config.FRONTEND_URL).origin;
export const callback = config.FRONTEND_CALLBACK_URL || origin + '/auth/callback';
if (new URL(callback).origin !== origin) throw new Error('Frontend callback origin mismatch');
