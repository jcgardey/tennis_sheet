import { Text } from '@/components/design-system/Text';
import { TSAlert } from '@/components/design-system/TSAlert';
import BookingSheet from './_components/BookingSheet';
import { getAllCourts } from '@/services/server/courts';
import { requireUser } from '@/services/server/auth';
import { getTranslations } from 'next-intl/server';

export const dynamic = 'force-dynamic';

type BookingSheetPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function BookingSheetPage({
  params,
}: BookingSheetPageProps) {
  const { locale } = await params;
  // proxy.ts only checks that the cookie exists; this also catches an expired token.
  await requireUser(locale);

  const [courts, t] = await Promise.all([
    getAllCourts().catch(() => null),
    getTranslations('Booking'),
  ]);

  return (
    <div className="mx-auto space-y-5">
      <Text variant="h1">{t('title')}</Text>
      {courts === null ? (
        <TSAlert status="error" message={t('errorLoadingCourts')} />
      ) : courts.length === 0 ? (
        <TSAlert status="warning" message={t('noCourts')} />
      ) : (
        <BookingSheet courts={courts} />
      )}
    </div>
  );
}
