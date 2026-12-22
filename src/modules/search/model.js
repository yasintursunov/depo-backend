import { z } from 'zod';

export const term = z.string().trim().max(200).default('');
