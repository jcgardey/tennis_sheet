import { DEFAULT_LOCALE, locales } from '../../i18n/types';

const DEFAULT_PATH = '/sheet';
const LOCALIZED_PATH = new RegExp(`^/(${locales.join('|')})(/.*)?$`);

const LOCALE_PREFIX = new RegExp(`^/(${locales.join('|')})(?=/|\\?|$)`);

// `next` comes from the URL, so only accept paths inside this app (no `//host` or `/\host`).
// Paths are locale-less (e.g. '/sheet'): the locale is added when navigating, so a
// leading locale is dropped to avoid '/es/en/sheet'.
export const getSafeNextPath = (next?: string | null): string => {
  if (
    !next ||
    !next.startsWith('/') ||
    next.startsWith('//') ||
    next.startsWith('/\\')
  ) {
    return DEFAULT_PATH;
  }
  const path = next.replace(LOCALE_PREFIX, '');
  return path === '' ? '/' : path;
};

const isPublicPath = (path: string) =>
  path === '/login' || path.startsWith('/login/');

const loginPath = (locale: string, next: string) =>
  next === '/'
    ? `/${locale}/login`
    : `/${locale}/login?next=${encodeURIComponent(next)}`;

/**
 * Where to send a page request, or null to let it through. Only checks that a session
 * cookie exists; whether the token is still valid is up to the API.
 * Paths without a locale are left to next-intl, which redirects them to a localized one first.
 */
export const resolveAuthRedirect = (
  pathname: string,
  search: string,
  hasSession: boolean,
): string | null => {
  const match = pathname.match(LOCALIZED_PATH);
  if (!match) {
    return null;
  }
  const [, locale, path = '/'] = match;
  if (hasSession || isPublicPath(path)) {
    return null;
  }
  return loginPath(locale, `${path}${search}`);
};

// Login URL for the page the browser is on, e.g. after the API answers 401.
export const getLoginUrl = (
  location: Pick<Location, 'pathname' | 'search'>,
): string =>
  resolveAuthRedirect(location.pathname, location.search, false) ??
  `/${DEFAULT_LOCALE}/login`;
