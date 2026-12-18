import { describe, expect, it } from 'vitest';
import { POST } from './route';

describe('POST /api/auth/logout', () => {
  it('clears the session cookie', async () => {
    const response = await POST();

    expect(response.status).toBe(204);
    const cookie = response.cookies.get('ts_session');
    expect(cookie?.value).toBe('');
    expect(cookie?.maxAge).toBe(0);
    expect(cookie?.httpOnly).toBe(true);
  });
});
