import axios, { isAxiosError } from 'axios';
import { getLoginUrl } from '@/lib/authRedirect';
import { hardNavigate } from '@/lib/navigation';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// A 401 outside the auth endpoints means the session expired while the page was open.
// (A 401 from /auth/login is just a wrong password, so the form handles it.)
export const redirectOnUnauthorized = (error: unknown) => {
  if (
    isAxiosError(error) &&
    error.response?.status === 401 &&
    !error.config?.url?.startsWith('/auth/') &&
    typeof window !== 'undefined'
  ) {
    hardNavigate(getLoginUrl(window.location));
  }
  return Promise.reject(error);
};

api.interceptors.response.use(undefined, redirectOnUnauthorized);

export default api;
