'use client';

import * as React from 'react';
import { Menu } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { LocaleSwitcher } from './LocaleSwitcher';
import { UserMenu } from './UserMenu';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from '@/components/ui/navigation-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { key: 'coaches', href: '/sheet' },
  { key: 'courts', href: '/sheet' },
] as const;

interface NavOptionsProps {
  orientation: 'horizontal' | 'vertical';
  onNavigate?: () => void;
  className?: string;
}

const NavOptions = ({
  orientation,
  onNavigate,
  className,
}: NavOptionsProps) => {
  const t = useTranslations('Navigation');
  const vertical = orientation === 'vertical';
  const locale = useLocale();

  return (
    <NavigationMenu className={className}>
      <NavigationMenuList
        className={cn(vertical && 'w-full flex-col items-stretch gap-1')}
      >
        {NAV_ITEMS.map(({ key, href }) => (
          <NavigationMenuItem key={key}>
            <NavigationMenuLink
              render={
                <Link
                  href={`/${locale}${href}`}
                  onClick={onNavigate}
                  className={cn(
                    '[&.active]:text-accent-foreground',
                    vertical && 'px-3 py-3 text-base',
                  )}
                >
                  {t(key)}
                </Link>
              }
            />
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export const NavigationBar = () => {
  const t = useTranslations('Navigation');
  const [open, setOpen] = React.useState(false);
  const locale = useLocale();
  // Signed-out visitors (login page) only see the logo and the language switcher.
  const { user } = useAuth();

  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex justify-between h-16 items-center px-4 md:px-8">
        <div className="flex items-center space-x-2">
          {user && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label={t('menu')}
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>{t('menu')}</SheetTitle>
                </SheetHeader>
                <div className="px-4">
                  <NavOptions
                    orientation="vertical"
                    className="w-full max-w-none"
                    onNavigate={() => setOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>
          )}
          <Link
            href={`/${locale}/sheet`}
            className="flex items-center space-x-2"
          >
            <img src="/logo.png" alt="Tennis Sheet" className="h-14 w-auto" />
          </Link>
          {user && (
            <NavOptions orientation="horizontal" className="hidden md:flex" />
          )}
        </div>

        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </div>
    </div>
  );
};
