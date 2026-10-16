'use client';

import { Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { locales, type Locale } from '../../../i18n/types';

export const getLocaleSwitchUrl = (
  currentLocation: Pick<Location, 'pathname' | 'search' | 'hash'>,
  nextLocale: Locale,
) => {
  const currentPath = currentLocation.pathname.replace(
    /^\/(es|en)(?=\/|$)/,
    '',
  );
  return `/${nextLocale}${currentPath}${currentLocation.search}${currentLocation.hash}`;
};

export const LocaleSwitcher: React.FC = () => {
  const locale = useLocale();
  const t = useTranslations('Navigation');
  const labels: Record<Locale, string> = {
    en: t('english'),
    es: t('spanish'),
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" aria-label={t('switchLanguage')}>
            ES | EN
            <Globe className="size-5" />
          </Button>
        }
      />

      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (value !== locale) {
              window.location.assign(
                getLocaleSwitchUrl(window.location, value as Locale),
              );
            }
          }}
        >
          {locales.map((code) => (
            <DropdownMenuRadioItem key={code} value={code}>
              {labels[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
