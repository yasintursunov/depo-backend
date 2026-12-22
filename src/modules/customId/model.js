import { z } from 'zod';

const element = z.object({
  element_type: z.enum([
    'fixed',
    'rand6',
    'rand9',
    'rand20',
    'rand32',
    'guid',
    'datetime',
    'sequence',
  ]),
  params: z
    .object({
      text: z.string().max(64).optional(),
      width: z.coerce.number().int().min(0).max(32).optional(),
    })
    .nullish(),
});
export const config = z.strictObject({ elements: z.array(element).max(16) });
