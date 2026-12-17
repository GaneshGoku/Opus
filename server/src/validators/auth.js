import { z } from 'zod';
const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z
  .string()
  .min(10, 'Use at least 10 characters')
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password exceeds 72 bytes',
  );
export const loginSchema = z.strictObject({ email, password });
export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2).max(80),
});
export const adminSchema = z.object({
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD: password,
});
