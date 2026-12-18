import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError, AxiosHeaders } from 'axios';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { messages } from '../../../../../i18n/messages';
import { LoginForm } from './LoginForm';

const { loginMock, hardNavigateMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  hardNavigateMock: vi.fn(),
}));
vi.mock('@/services/auth', () => ({ login: loginMock }));
vi.mock('@/lib/navigation', () => ({ hardNavigate: hardNavigateMock }));

const axiosErrorWithStatus = (status: number) =>
  new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: {},
  });

const renderForm = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QueryClientProvider client={new QueryClient()}>
        <LoginForm next="/sheet?date=2026-12-18" />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

const fillAndSubmit = (email: string, password: string) => {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
};

describe('LoginForm', () => {
  beforeEach(() => {
    loginMock.mockReset();
    hardNavigateMock.mockReset();
  });

  it('shows translated validation errors and does not submit', async () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('logs in and goes to the next page in the current locale', async () => {
    loginMock.mockResolvedValue({ id: 1 });
    renderForm();

    fillAndSubmit('admin@example.com', 'secret');

    await waitFor(() =>
      expect(hardNavigateMock).toHaveBeenCalledWith('/en/sheet?date=2026-12-18'),
    );
    expect(loginMock.mock.calls[0][0]).toEqual({
      email: 'admin@example.com',
      password: 'secret',
    });
  });

  it('shows an error for wrong credentials', async () => {
    loginMock.mockRejectedValue(axiosErrorWithStatus(401));
    renderForm();

    fillAndSubmit('admin@example.com', 'wrong');

    expect(
      await screen.findByText('Incorrect email or password.'),
    ).toBeInTheDocument();
    expect(hardNavigateMock).not.toHaveBeenCalled();
  });

  it('shows a generic error when the API fails', async () => {
    loginMock.mockRejectedValue(axiosErrorWithStatus(502));
    renderForm();

    fillAndSubmit('admin@example.com', 'secret');

    expect(
      await screen.findByText("We couldn't sign you in. Please try again."),
    ).toBeInTheDocument();
  });
});
