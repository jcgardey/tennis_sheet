import { z } from 'zod';

// Validation messages are translation keys from the 'Auth' namespace.
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'emailRequired')
    .pipe(z.email('emailInvalid')),
  password: z.string().min(1, 'passwordRequired'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
