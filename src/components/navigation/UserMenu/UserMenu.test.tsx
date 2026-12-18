import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { messages } from '../../../../i18n/messages';
import { AuthProvider } from '@/components/auth/AuthProvider';
import type { CurrentUser } from '@/services/schemas/auth';
import { UserMenu } from './UserMenu';

const { logoutMock, hardNavigateMock, toastErrorMock } = vi.hoisted(() => ({
  logoutMock: vi.fn(),
  hardNavigateMock: vi.fn(),
  toastErrorMock: vi.fn(),
}));
vi.mock('@/services/auth', () => ({ logout: logoutMock }));
vi.mock('@/lib/navigation', () => ({ hardNavigate: hardNavigateMock }));
vi.mock('sonner', () => ({ toast: { error: toastErrorMock } }));

const admin: CurrentUser = {
  id: 1,
  personId: 10,
  name: 'Admin',
  email: 'admin@example.com',
  roles: ['ADMIN'],
};

const renderMenu = (user: CurrentUser | null) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <AuthProvider user={user}>
        <UserMenu />
      </AuthProvider>
    </NextIntlClientProvider>,
  );

const openMenu = () =>
  fireEvent.click(screen.getByRole('button', { name: 'User menu' }));

describe('UserMenu', () => {
  beforeEach(() => {
    logoutMock.mockReset();
    hardNavigateMock.mockReset();
    toastErrorMock.mockReset();
  });

  it('renders nothing without a user', () => {
    renderMenu(null);

    expect(screen.queryByRole('button', { name: 'User menu' })).toBeNull();
  });

  it('shows the user name and email', async () => {
    renderMenu(admin);
    openMenu();

    expect(await screen.findByText('admin@example.com')).toBeInTheDocument();
  });

  it('logs out', async () => {
    logoutMock.mockResolvedValue(undefined);
    renderMenu(admin);
    openMenu();

    fireEvent.click(await screen.findByRole('menuitem', { name: 'Log out' }));

    await waitFor(() =>
      expect(hardNavigateMock).toHaveBeenCalledWith('/en/login'),
    );
  });

  it('shows a toast when logging out fails', async () => {
    logoutMock.mockRejectedValue(new Error('network'));
    renderMenu(admin);
    openMenu();

    fireEvent.click(await screen.findByRole('menuitem', { name: 'Log out' }));

    await waitFor(() =>
      expect(toastErrorMock).toHaveBeenCalledWith(
        "We couldn't log you out. Please try again.",
      ),
    );
    expect(hardNavigateMock).not.toHaveBeenCalled();
  });
});
