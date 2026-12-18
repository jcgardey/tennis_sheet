import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('API_BASE_URL', 'http://spring-api.internal');

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

import { POST } from './route';

const user = {
  id: 1,
  personId: 10,
  name: 'Admin',
  email: 'admin@example.com',
  roles: ['ADMIN'],
};

const loginRequest = () =>
  new NextRequest('http://localhost/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', password: 'secret' }),
  });

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it('sets the session cookie and returns only the user', async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        accessToken: 'jwt-123',
        tokenType: 'Bearer',
        expiresIn: 3600,
        user,
      }),
    );

    const response = await POST(loginRequest());

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://spring-api.internal/api/auth/login');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      email: 'admin@example.com',
      password: 'secret',
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ user });
    expect(JSON.stringify(body)).not.toContain('jwt-123');

    const cookie = response.cookies.get('ts_session');
    expect(cookie?.value).toBe('jwt-123');
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe('lax');
    expect(cookie?.path).toBe('/');
    expect(cookie?.maxAge).toBe(3600);
  });

  it('forwards the error status and body without setting a cookie', async () => {
    fetchMock.mockResolvedValue(
      Response.json(
        { message: 'Invalid credentials', status: 401 },
        { status: 401 },
      ),
    );

    const response = await POST(loginRequest());

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      message: 'Invalid credentials',
    });
    expect(response.cookies.get('ts_session')).toBeUndefined();
  });

  it('returns 502 when the API is unreachable', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    const response = await POST(loginRequest());

    expect(response.status).toBe(502);
  });

  it('returns 502 when the API response is malformed', async () => {
    fetchMock.mockResolvedValue(Response.json({ token: 'jwt-123' }));

    const response = await POST(loginRequest());

    expect(response.status).toBe(502);
    expect(response.cookies.get('ts_session')).toBeUndefined();
  });
});
