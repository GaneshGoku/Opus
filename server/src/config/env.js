import { z } from 'zod';

const schema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    MONGODB_URI: z
      .string()
      .regex(/^mongodb(?:\+srv)?:\/\/[^/\s]+\/[^/?\s]+(?:\?\S+)?$/),
    JWT_SECRET: z.string().trim().min(32),
    JWT_EXPIRES_IN: z
      .string()
      .regex(/^[1-9]\d{0,3}[smhd]$/)
      .default('8h'),
    CLIENT_ORIGIN: z.string().refine((value) => {
      try {
        const url = new URL(value);
        return (
          ['http:', 'https:'].includes(url.protocol) && url.origin === value
        );
      } catch {
        return false;
      }
    }),
  })
  .refine(
    (env) =>
      env.NODE_ENV !== 'production' || env.CLIENT_ORIGIN.startsWith('https://'),
    { path: ['CLIENT_ORIGIN'] },
  );

export function parseEnv(source) {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join('.'));
    throw new Error('Missing or invalid configuration: ' + fields.join(', '));
  }
  return parsed.data;
}
