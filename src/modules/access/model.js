import { z } from 'zod';

export const grant = z.strictObject({ user_id: z.uuid(), can_write: z.boolean().default(true) });
export const revoke = grant.pick({ user_id: true });
