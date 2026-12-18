import { NextRequest, NextResponse } from 'next/server';
import { fetchSpring } from '@/lib/server/api';
import { errorResponse } from '@/lib/server/response';
import { setSessionCookie } from '@/lib/server/session';
import {
  springLoginResponseSchema,
  type LoginResponse,
} from '@/services/schemas/auth';

// Takes precedence over the catch-all proxy: it keeps the token in an httpOnly
// cookie and only returns the user to the browser.
export async function POST(request: NextRequest) {
  let upstream: Response;
  try {
    upstream = await fetchSpring('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: await request.text(),
    });
  } catch {
    return errorResponse();
  }

  if (!upstream.ok) {
    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: {
        'Content-Type':
          upstream.headers.get('content-type') ?? 'application/json',
      },
    });
  }

  const parsed = springLoginResponseSchema.safeParse(await upstream.json());
  if (!parsed.success) {
    return errorResponse();
  }

  const { accessToken, expiresIn, user } = parsed.data;
  const response = NextResponse.json<LoginResponse>(
    { user },
    { headers: { 'Cache-Control': 'no-store' } },
  );
  setSessionCookie(response, accessToken, expiresIn);
  return response;
}
