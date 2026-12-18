import api from '@/lib/api';
import {
  loginResponseSchema,
  type CurrentUser,
} from '@/services/schemas/auth';

export interface LoginCredentials {
  email: string;
  password: string;
}

// Hits our own route handlers (app/api/auth/*), which manage the session cookie.
export const login = async (
  credentials: LoginCredentials,
): Promise<CurrentUser> => {
  const res = await api.post('/auth/login', credentials);
  return loginResponseSchema.parse(res.data).user;
};

export const logout = async (): Promise<void> => {
  await api.post('/auth/logout');
};
