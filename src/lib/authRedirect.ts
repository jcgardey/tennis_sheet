const DEFAULT_PATH = '/sheet';

// `next` comes from the URL, so only accept paths inside this app (no `//host` or `/\host`).
// Paths are locale-less (e.g. '/sheet'): the locale is added when navigating.
export const getSafeNextPath = (next?: string | null): string =>
  next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\')
    ? next
    : DEFAULT_PATH;
