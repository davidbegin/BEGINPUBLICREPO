import { z } from 'zod';

export const healthcheckResponseSchema = z.object({
  ok: z.literal(true),
});

export type HealthcheckResponse = z.infer<typeof healthcheckResponseSchema>;
