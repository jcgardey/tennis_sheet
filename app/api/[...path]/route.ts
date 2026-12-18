import { NextRequest, NextResponse } from 'next/server';
import { errorResponse } from '@/lib/server/response';
import { fetchSpring } from '@/lib/server/api';
import { bearer } from '@/lib/server/session';
import { SESSION_COOKIE } from '@/consts/auth';

// The browser only sends the session cookie. Spring expects a bearer token instead,
// so the cookie never leaves this server and the token never reaches the browser.
const buildUpstreamHeaders = (request: NextRequest) => {
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('authorization');
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    headers.set('authorization', bearer(token));
  }
  return headers;
};

async function handleRequest(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (!pathname.startsWith('/api/')) {
    return NextResponse.json(
      { message: 'API route not found' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const upstreamUri = `${pathname}${request.nextUrl.search}`;
  const method = request.method;
  const hasBody = !['GET', 'HEAD', 'OPTIONS'].includes(method);

  try {
    const response = await fetchSpring(upstreamUri, {
      method,
      headers: buildUpstreamHeaders(request),
      body: hasBody ? request.body : undefined,
      // Required by undici/fetch when streaming a request body.
      ...(hasBody ? { duplex: 'half' } : {}),
    } as RequestInit);

    return new NextResponse(response.body, {
      status: response.status,
      headers: response.headers,
    });
  } catch {
    return errorResponse();
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const HEAD = handleRequest;
export const OPTIONS = handleRequest;
