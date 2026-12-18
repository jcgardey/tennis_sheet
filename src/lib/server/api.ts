import 'server-only';

import { bearer, getSessionToken } from './session';

const getApiBaseUrl = (): string => {
  const baseURL = process.env.API_BASE_URL;
  if (!baseURL) {
    throw new Error('API_BASE_URL is not configured');
  }
  return baseURL;
};

// Raw call to Spring: the caller decides which headers to send.
export const fetchSpring = (path: string, init?: RequestInit): Promise<Response> =>
  fetch(`${getApiBaseUrl()}${path}`, init);

// For server components: sends the session token from the cookie, if there is one.
export const apiFetch = async (
  path: string,
  init?: RequestInit,
): Promise<Response> => {
  const token = await getSessionToken();
  const headers = new Headers(init?.headers);
  if (token) {
    headers.set('Authorization', bearer(token));
  }
  return fetchSpring(path, { ...init, headers });
};
