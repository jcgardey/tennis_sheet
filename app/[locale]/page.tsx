import { Text } from '@/components/design-system/Text';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { requireUser } from '@/services/server/auth';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireUser(locale);
  const t = await getTranslations('Home');

  return (
    <main className="container space-y-4 px-4 py-8">
      <Text variant="h1">{t('title')}</Text>
      <p>{t('description')}</p>
      <Link className="underline" href={`/${locale}/sheet`}>
        {t('openBooking')}
      </Link>
    </main>
  );
}
