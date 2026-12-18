import { describe, expect, it } from 'vitest';
import {
  getLoginUrl,
  getSafeNextPath,
  resolveAuthRedirect,
} from './authRedirect';

describe('resolveAuthRedirect', () => {
  it('sends requests without a session to the login page with next', () => {
    expect(resolveAuthRedirect('/es/sheet', '?date=2026-12-18', false)).toBe(
      '/es/login?next=%2Fsheet%3Fdate%3D2026-12-18',
    );
  });

  it('omits next for the locale root', () => {
    expect(resolveAuthRedirect('/en', '', false)).toBe('/en/login');
    expect(resolveAuthRedirect('/en/', '', false)).toBe('/en/login');
  });

  it('lets requests with a session through', () => {
    expect(resolveAuthRedirect('/es/sheet', '', true)).toBeNull();
  });

  it('keeps the login page public, with or without a session', () => {
    expect(resolveAuthRedirect('/es/login', '', false)).toBeNull();
    expect(resolveAuthRedirect('/en/login', '?next=%2Fsheet', true)).toBeNull();
  });

  it('leaves paths without a locale to next-intl', () => {
    expect(resolveAuthRedirect('/', '', false)).toBeNull();
    expect(resolveAuthRedirect('/sheet', '', false)).toBeNull();
    expect(resolveAuthRedirect('/esx/sheet', '', false)).toBeNull();
  });
});

describe('getSafeNextPath', () => {
  it('accepts paths inside the app', () => {
    expect(getSafeNextPath('/sheet?date=2026-12-18')).toBe(
      '/sheet?date=2026-12-18',
    );
  });

  it('drops a leading locale', () => {
    expect(getSafeNextPath('/en/sheet?date=1')).toBe('/sheet?date=1');
    expect(getSafeNextPath('/es')).toBe('/');
    expect(getSafeNextPath('/esx')).toBe('/esx');
  });

  it('falls back to the sheet for missing or external targets', () => {
    expect(getSafeNextPath(undefined)).toBe('/sheet');
    expect(getSafeNextPath('')).toBe('/sheet');
    expect(getSafeNextPath('https://evil.example')).toBe('/sheet');
    expect(getSafeNextPath('//evil.example')).toBe('/sheet');
    expect(getSafeNextPath('/\\evil.example')).toBe('/sheet');
  });
});

describe('getLoginUrl', () => {
  it('builds the login URL for the current page', () => {
    expect(getLoginUrl({ pathname: '/en/sheet', search: '?date=1' })).toBe(
      '/en/login?next=%2Fsheet%3Fdate%3D1',
    );
  });

  it('falls back to the default locale', () => {
    expect(getLoginUrl({ pathname: '/', search: '' })).toBe('/es/login');
  });
});
