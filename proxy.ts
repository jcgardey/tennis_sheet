import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/consts/auth';
import { resolveAuthRedirect } from '@/lib/authRedirect';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const redirectTo = resolveAuthRedirect(
    pathname,
    search,
    request.cookies.has(SESSION_COOKIE),
  );
  if (redirectTo) {
    return NextResponse.redirect(new URL(redirectTo, request.url));
  }
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
