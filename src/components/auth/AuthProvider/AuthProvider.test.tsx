import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { messages } from '../../../../i18n/messages';
import type { CurrentUser } from '@/services/schemas/auth';
import { AuthProvider, useAuth } from './AuthProvider';

const { logoutMock, hardNavigateMock } = vi.hoisted(() => ({
  logoutMock: vi.fn(),
  hardNavigateMock: vi.fn(),
}));
vi.mock('@/services/auth', () => ({ logout: logoutMock }));
vi.mock('@/lib/navigation', () => ({ hardNavigate: hardNavigateMock }));

const admin: CurrentUser = {
  id: 1,
  personId: 10,
  name: 'Admin',
  email: 'admin@example.com',
  roles: ['ADMIN'],
};

function Consumer() {
  const { user, hasRole, logout } = useAuth();
  return (
    <div>
      <span>{user?.name ?? 'anonymous'}</span>
      <span>admin:{String(hasRole('ADMIN'))}</span>
      <span>coach:{String(hasRole('COACH'))}</span>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
}

const renderWith = (user: CurrentUser | null) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <AuthProvider user={user}>
        <Consumer />
      </AuthProvider>
    </NextIntlClientProvider>,
  );

describe('AuthProvider', () => {
  beforeEach(() => {
    logoutMock.mockReset();
    hardNavigateMock.mockReset();
  });

  it('exposes the user and their roles', () => {
    renderWith(admin);

    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('admin:true')).toBeInTheDocument();
    expect(screen.getByText('coach:false')).toBeInTheDocument();
  });

  it('has no roles without a user', () => {
    renderWith(null);

    expect(screen.getByText('anonymous')).toBeInTheDocument();
    expect(screen.getByText('admin:false')).toBeInTheDocument();
  });

  it('logs out and reloads on the login page of the current locale', async () => {
    logoutMock.mockResolvedValue(undefined);
    renderWith(admin);

    fireEvent.click(screen.getByRole('button', { name: 'logout' }));

    await waitFor(() =>
      expect(hardNavigateMock).toHaveBeenCalledWith('/en/login'),
    );
    expect(logoutMock).toHaveBeenCalled();
  });

  it('throws when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Consumer />)).toThrow(
      'useAuth must be used within an AuthProvider',
    );
  });
});
