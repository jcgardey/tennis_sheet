import 'server-only';

import { cache } from 'react';
import { apiFetch } from '@/lib/server/api';
import { getSessionToken } from '@/lib/server/session';
import {
  currentUserSchema,
  type CurrentUser,
} from '@/services/schemas/auth';
import { redirect } from '../../../i18n/navigation';

// Cached per request, so the layout and the page share one call to /api/auth/me.
// Returns null without a session or when the API rejects the token.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!(await getSessionToken())) {
    return null;
  }
  const response = await apiFetch('/api/auth/me', { cache: 'no-store' });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Spring API request failed with status ${response.status}`);
  }
  return currentUserSchema.parse(await response.json());
});

// For pages that need a signed-in user: sends everyone else to the login page.
export const requireUser = async (locale: string): Promise<CurrentUser> => {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return redirect({ href: '/login', locale });
  }
  return user;
};
