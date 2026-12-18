import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import '@/styles.css';
import { NavigationBar } from '@/components/navigation/NavigationBar';
import AppProviders from '@/components/providers/AppProviders';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { getCurrentUser } from '@/services/server/auth';
import { routing } from '../../i18n/routing';

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return {
    title: 'Tennis Sheet',
    description: t('description'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // If the API is down, render as signed out instead of failing every page.
  const user = await getCurrentUser().catch(() => null);

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale}>
          <AppProviders>
            <AuthProvider user={user}>
              <NavigationBar />
              <div className="min-h-screen p-4 md:p-8 font-sans text-foreground">
                {children}
              </div>
            </AuthProvider>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
