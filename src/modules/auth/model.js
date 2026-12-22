import { z } from 'zod';

export const googleUser = z.object({
  google_id: z.string().min(1),
  email: z.email(),
  name: z.string().nullable(),
});
