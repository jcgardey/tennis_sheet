import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { hardNavigateMock } = vi.hoisted(() => ({ hardNavigateMock: vi.fn() }));
vi.mock('@/lib/navigation', () => ({ hardNavigate: hardNavigateMock }));

import { redirectOnUnauthorized } from './api';

const errorFor = (url: string, status: number) =>
  new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    { url, headers: new AxiosHeaders() },
    undefined,
    {
      status,
      statusText: '',
      headers: {},
      config: { url, headers: new AxiosHeaders() },
      data: {},
    },
  );

describe('redirectOnUnauthorized', () => {
  beforeEach(() => {
    hardNavigateMock.mockReset();
    window.history.replaceState({}, '', '/en/sheet?date=2026-12-18');
  });

  it('sends the user to login when the session expired', async () => {
    const error = errorFor('/courts/1/reservations', 401);

    await expect(redirectOnUnauthorized(error)).rejects.toBe(error);
    expect(hardNavigateMock).toHaveBeenCalledWith(
      '/en/login?next=%2Fsheet%3Fdate%3D2026-12-18',
    );
  });

  it('leaves 401s from the auth endpoints to the caller', async () => {
    await expect(
      redirectOnUnauthorized(errorFor('/auth/login', 401)),
    ).rejects.toBeInstanceOf(AxiosError);
    expect(hardNavigateMock).not.toHaveBeenCalled();
  });

  it('ignores other errors', async () => {
    await expect(
      redirectOnUnauthorized(errorFor('/courts', 500)),
    ).rejects.toBeInstanceOf(AxiosError);
    expect(hardNavigateMock).not.toHaveBeenCalled();
  });
});
