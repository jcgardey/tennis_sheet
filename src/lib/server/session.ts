import 'server-only';

import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/consts/auth';

export const getSessionToken = async (): Promise<string | undefined> =>
  (await cookies()).get(SESSION_COOKIE)?.value;

export const bearer = (token: string) => `Bearer ${token}`;

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
} as const;

// Every login method (password today, Google later) ends by calling this with the API's token.
export const setSessionCookie = (
  response: NextResponse,
  token: string,
  expiresIn: number,
) => {
  response.cookies.set(SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: expiresIn,
  });
};

export const clearSessionCookie = (response: NextResponse) => {
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
};
