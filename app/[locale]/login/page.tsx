import { getTranslations } from 'next-intl/server';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getSafeNextPath } from '@/lib/authRedirect';
import { getCurrentUser } from '@/services/server/auth';
import { redirect } from '../../../i18n/navigation';
import { LoginForm } from './_components/LoginForm';

export const dynamic = 'force-dynamic';

type LoginPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({
  params,
  searchParams,
}: LoginPageProps) {
  const [{ locale }, { next }] = await Promise.all([params, searchParams]);
  const nextPath = getSafeNextPath(typeof next === 'string' ? next : null);

  // Checked here and not in proxy.ts: an expired cookie must still be able to see the form.
  const user = await getCurrentUser().catch(() => null);
  if (user) {
    redirect({ href: nextPath, locale });
  }

  const t = await getTranslations('Auth');

  return (
    <div className="mx-auto mt-8 w-full max-w-sm">
      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>{t('subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm next={nextPath} />
        </CardContent>
      </Card>
    </div>
  );
}
