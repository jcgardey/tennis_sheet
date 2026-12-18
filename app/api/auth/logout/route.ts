import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/server/session';

// Tokens are stateless, so logging out only removes the cookie.
export async function POST() {
  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  return response;
}
