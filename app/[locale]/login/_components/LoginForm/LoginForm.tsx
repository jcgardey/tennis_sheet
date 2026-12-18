'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { TSAlert } from '@/components/design-system/TSAlert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/useLogin';
import { hardNavigate } from '@/lib/navigation';
import { loginSchema, type LoginFormData } from '../../_schemas/loginSchema';

interface LoginFormProps {
  // Locale-less path to go to after signing in (e.g. '/sheet').
  next: string;
}

export function LoginForm({ next }: LoginFormProps) {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const { mutate, isPending, error } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const translateError = (message?: string) =>
    message ? t(message as Parameters<typeof t>[0]) : undefined;

  const submitError = !error
    ? null
    : isAxiosError(error) && error.response?.status === 401
      ? t('invalidCredentials')
      : t('genericError');

  const onSubmit = (data: LoginFormData) =>
    mutate(data, {
      // Full load so the layout reads the new session on the server.
      onSuccess: () => hardNavigate(`/${locale}${next}`),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {submitError && <TSAlert status="error" message={submitError} />}

      <Field data-invalid={!!errors.email}>
        <FieldLabel htmlFor="email">{t('email')}</FieldLabel>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register('email')}
        />
        <FieldError>{translateError(errors.email?.message)}</FieldError>
      </Field>

      <Field data-invalid={!!errors.password}>
        <FieldLabel htmlFor="password">{t('password')}</FieldLabel>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
        <FieldError>{translateError(errors.password?.message)}</FieldError>
      </Field>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? t('submitting') : t('submit')}
      </Button>

      {/* External providers (e.g. "Continue with Google") go here. */}
    </form>
  );
}
