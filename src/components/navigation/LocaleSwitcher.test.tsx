import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { messages } from '../../../i18n/messages';
import { LocaleSwitcher } from './LocaleSwitcher';

const renderSwitcher = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <LocaleSwitcher />
    </NextIntlClientProvider>,
  );

describe('LocaleSwitcher', () => {
  it('lists both languages with the current one selected', async () => {
    renderSwitcher();

    fireEvent.click(screen.getByRole('button', { name: 'Switch language' }));

    expect(
      await screen.findByRole('menuitemradio', { name: 'English' }),
    ).toBeChecked();
    expect(
      screen.getByRole('menuitemradio', { name: 'Español' }),
    ).not.toBeChecked();
  });
});
