import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('API_BASE_URL', 'http://spring-api.internal');

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

const { cookieStore, redirectMock } = vi.hoisted(() => ({
  cookieStore: { get: vi.fn() },
  redirectMock: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vi.mock('next/headers', () => ({ cookies: async () => cookieStore }));
vi.mock('../../../i18n/navigation', () => ({ redirect: redirectMock }));

import { getCurrentUser, requireUser } from './auth';

const user = {
  id: 1,
  personId: 10,
  name: 'Admin',
  email: 'admin@example.com',
  roles: ['ADMIN'],
};

describe('getCurrentUser', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    cookieStore.get.mockReset();
  });

  it('returns null without calling the API when there is no session', async () => {
    cookieStore.get.mockReturnValue(undefined);

    await expect(getCurrentUser()).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the user with the session token', async () => {
    cookieStore.get.mockReturnValue({ value: 'jwt-123' });
    fetchMock.mockResolvedValue(Response.json(user));

    await expect(getCurrentUser()).resolves.toEqual(user);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://spring-api.internal/api/auth/me');
    expect(init.headers.get('authorization')).toBe('Bearer jwt-123');
  });

  it('returns null when the API rejects the token', async () => {
    cookieStore.get.mockReturnValue({ value: 'expired' });
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it('throws on other API errors', async () => {
    cookieStore.get.mockReturnValue({ value: 'jwt-123' });
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    await expect(getCurrentUser()).rejects.toThrow('500');
  });
});

describe('requireUser', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    cookieStore.get.mockReset();
    redirectMock.mockClear();
  });

  it('redirects to login without a session', async () => {
    cookieStore.get.mockReturnValue(undefined);

    await expect(requireUser('es')).rejects.toThrow('NEXT_REDIRECT');
    expect(redirectMock).toHaveBeenCalledWith({ href: '/login', locale: 'es' });
  });

  it('returns the user when signed in', async () => {
    cookieStore.get.mockReturnValue({ value: 'jwt-123' });
    fetchMock.mockResolvedValue(Response.json(user));

    await expect(requireUser('en')).resolves.toEqual(user);
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
