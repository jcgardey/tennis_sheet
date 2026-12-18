import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { messages } from '../../../i18n/messages';
import { AuthProvider } from '@/components/auth/AuthProvider';
import type { CurrentUser } from '@/services/schemas/auth';
import { NavigationBar } from './NavigationBar';
import { getLocaleSwitchUrl } from './LocaleSwitcher';

const admin: CurrentUser = {
  id: 1,
  personId: 10,
  name: 'Admin',
  email: 'admin@example.com',
  roles: ['ADMIN'],
};

const renderNavigation = (user: CurrentUser | null = admin) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <AuthProvider user={user}>
        <NavigationBar />
      </AuthProvider>
    </NextIntlClientProvider>,
  );

describe('NavigationBar', () => {
  describe('Basic rendering', () => {
    it('renders the navigation bar', () => {
      renderNavigation();

      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('renders the logo image', () => {
      renderNavigation();

      const logo = screen.getByAltText('Tennis Sheet');
      expect(logo).toBeInTheDocument();
      expect(logo).toHaveAttribute('src', '/logo.png');
    });

    it('renders navigation items', () => {
      renderNavigation();

      const courtsLink = screen.getByText('Courts');
      expect(courtsLink).toBeInTheDocument();
      expect(courtsLink.closest('a')).toHaveAttribute('href', '/en/sheet');

      const coachesLink = screen.getByText('Coaches');
      expect(coachesLink).toBeInTheDocument();
      expect(coachesLink.closest('a')).toHaveAttribute('href', '/en/sheet');

      expect(
        screen.getByRole('button', { name: 'Switch language' }),
      ).toBeInTheDocument();
    });
  });

  describe('Session', () => {
    it('shows the user menu when signed in', () => {
      renderNavigation();

      expect(
        screen.getByRole('button', { name: 'User menu' }),
      ).toBeInTheDocument();
    });

    it('hides navigation and the user menu when signed out', () => {
      renderNavigation(null);

      expect(screen.queryByText('Courts')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'User menu' })).toBeNull();
      expect(
        screen.getByRole('button', { name: 'Switch language' }),
      ).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('logo has proper alt text', () => {
      renderNavigation();

      const logo = screen.getByAltText('Tennis Sheet');
      expect(logo).toBeInTheDocument();
    });
  });
});

describe('getLocaleSwitchUrl', () => {
  it('preserves the current route, query, and hash when changing locale', () => {
    expect(
      getLocaleSwitchUrl(
        { pathname: '/es/sheet', search: '?date=2025-06-01', hash: '#court-2' },
        'en',
      ),
    ).toBe('/en/sheet?date=2025-06-01#court-2');
  });
});
