import { Link, useMatchRoute } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Settings2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HeyMynahLogo } from '@/components/HeyMynahLogo';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { type NavItem, PRIMARY_NAV } from '@/lib/navigation';
import { cn } from '@/lib/utils/cn';
import { usePlatform } from '@/platform/PlatformContext';
import type { UpdateStatus } from '@/platform/types';
import { EngineStatus } from './EngineStatus';

export function useIsActive() {
  const matchRoute = useMatchRoute();
  return (item: NavItem) =>
    !!(item.path === '/'
      ? matchRoute({ to: '/', fuzzy: false })
      : matchRoute({ to: item.path, fuzzy: true }));
}

/** Brand, section tabs, and global controls. On phones only the brand and status remain. */
export function TopBar() {
  const { t } = useTranslation();
  const isActive = useIsActive();
  const platform = usePlatform();
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>(platform.updater.getStatus());
  useEffect(() => platform.updater.subscribe(setUpdateStatus), [platform.updater]);
  const settingsActive = isActive({
    id: 'settings',
    path: '/settings',
    icon: Settings2,
    labelKey: '',
  });

  return (
    <header className="relative z-40 shrink-0 px-3 pt-3 md:px-6">
      <div className="glass flex h-14 items-center gap-3 rounded-[calc(var(--radius)+0.5rem)] px-2.5 md:px-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 pr-1"
          aria-label={t('shell.home')}
        >
          <HeyMynahLogo className="h-9 w-9" />
          <span className="font-display text-[15px] font-semibold tracking-tight">HeyMynah</span>
        </Link>

        {/* Sections (tablet and up) */}
        <nav
          aria-label={t('nav.sections')}
          className="mx-auto hidden min-w-0 items-center gap-1 rounded-pill bg-foreground/[0.04] p-1 md:flex"
        >
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                title={t(item.labelKey)}
                className={cn(
                  'relative flex h-9 items-center gap-2 rounded-pill px-3 text-sm font-semibold transition-colors',
                  active ? 'text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="topbar-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="btn-3d absolute inset-0 rounded-pill"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 hidden lg:inline">{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        {/* Global controls */}
        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          <span className="hidden sm:inline-flex">
            <EngineStatus />
          </span>
          <span className="sm:hidden">
            <EngineStatus compact />
          </span>
          <ThemeSwitcher />
          <Link
            to="/settings"
            aria-label={t('nav.settings')}
            title={t('nav.settings')}
            aria-current={settingsActive ? 'page' : undefined}
            className={cn(
              'key-3d relative hidden h-9 w-9 items-center justify-center rounded-pill md:flex',
              settingsActive ? 'text-accent' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Settings2 className="h-[18px] w-[18px]" />
            {updateStatus.available && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-background" />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
