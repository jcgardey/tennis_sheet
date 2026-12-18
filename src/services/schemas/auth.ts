import { z } from 'zod';

export const roleSchema = z.enum(['ADMIN', 'COACH', 'PLAYER']);
export type Role = z.infer<typeof roleSchema>;

export const currentUserSchema = z.object({
  id: z.number(),
  personId: z.number(),
  name: z.string(),
  email: z.string(),
  roles: z.array(roleSchema),
});
export type CurrentUser = z.infer<typeof currentUserSchema>;

// What Spring returns from POST /api/auth/login. Only the login route handler sees it.
export const springLoginResponseSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().positive(),
  user: currentUserSchema,
});

// What our own route handler returns to the browser: the user, never the token.
export const loginResponseSchema = z.object({
  user: currentUserSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;
