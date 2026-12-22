import { z } from 'zod';

export function pagination(input, size = 50) {
  const { limit, offset } = z
    .object({
      limit: z.coerce.number().int().min(1).max(100).default(size),
      offset: z.coerce.number().int().min(0).max(10000000).default(0),
    })
    .parse(input);
  return [offset, offset + limit - 1];
}
