import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Link } from '@tanstack/react-router';
import { Ellipsis, Mic, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ThemeSwatch } from '@/components/ThemeSwitcher';
import { DOCK_CENTER, DOCK_LEFT, DOCK_MORE, DOCK_RIGHT, type NavItem } from '@/lib/navigation';
import { THEMES } from '@/lib/themes';
import { cn } from '@/lib/utils/cn';
import { useUIStore } from '@/stores/uiStore';
import { useIsActive } from './TopBar';

function DockTab({ item, active }: { item: NavItem; active: boolean }) {
  const { t } = useTranslation();
  const Icon = item.icon;
  return (
    <Link
      to={item.path}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors',
        active ? 'text-accent' : 'text-muted-foreground',
      )}
    >
      <span
        className={cn(
          'flex h-8 w-12 items-center justify-center rounded-pill transition-colors',
          active && 'bg-accent/15',
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      {t(item.labelKey)}
    </Link>
  );
}

/** Phone navigation: fixed bottom dock with a raised Listen button and a "More" sheet. */
export function MobileDock() {
  const { t } = useTranslation();
  const isActive = useIsActive();
  const [moreOpen, setMoreOpen] = useState(false);
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const moreActive = DOCK_MORE.some(isActive);
  const centerActive = isActive(DOCK_CENTER);

  return (
    <>
      <nav
        aria-label={t('nav.sections')}
        className="glass fixed inset-x-0 bottom-0 z-50 flex items-stretch rounded-none border-x-0 border-b-0 px-2 md:hidden"
        style={{ height: 'var(--dock-h)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {DOCK_LEFT.map((item) => (
          <DockTab key={item.id} item={item} active={isActive(item)} />
        ))}

        <div className="flex flex-1 items-start justify-center">
          <Link
            to={DOCK_CENTER.path}
            aria-label={t(DOCK_CENTER.labelKey)}
            aria-current={centerActive ? 'page' : undefined}
            className={cn(
              'btn-3d -mt-6 flex h-16 w-16 items-center justify-center rounded-full ring-4 ring-background',
              centerActive && 'scale-105',
            )}
          >
            <Mic className="h-7 w-7" />
          </Link>
        </div>

        {DOCK_RIGHT.map((item) => (
          <DockTab key={item.id} item={item} active={isActive(item)} />
        ))}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            'flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold',
            moreActive ? 'text-accent' : 'text-muted-foreground',
          )}
        >
          <span
            className={cn(
              'flex h-8 w-12 items-center justify-center rounded-pill',
              moreActive && 'bg-accent/15',
            )}
          >
            <Ellipsis className="h-5 w-5" />
          </span>
          {t('nav.more')}
        </button>
      </nav>

      <DialogPrimitive.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden" />
          <DialogPrimitive.Content
            className="glass-strong glass fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-[1.75rem] rounded-b-none border-b-0 p-5 md:hidden"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-muted-foreground/30" />
            <div className="mb-3 flex items-center justify-between">
              <DialogPrimitive.Title className="text-lg font-bold">
                {t('nav.more')}
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label={t('common.close')}
                className="key-3d flex h-9 w-9 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>
            <DialogPrimitive.Description className="sr-only">
              {t('nav.moreDescription')}
            </DialogPrimitive.Description>

            <div className="grid grid-cols-3 gap-3">
              {DOCK_MORE.map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'key-3d flex flex-col items-center gap-2 rounded-2xl px-2 py-4 text-sm font-semibold',
                      active && 'border-accent text-accent',
                    )}
                  >
                    <Icon className="h-6 w-6" />
                    {t(item.labelKey)}
                  </Link>
                );
              })}
            </div>

            <div className="mb-2 mt-6 text-sm font-medium text-muted-foreground">
              {t('settings.theme.label')}
            </div>
            <div className="grid grid-cols-4 gap-3">
              {THEMES.map((def) => (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => setTheme(def.id)}
                  aria-pressed={theme === def.id}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-xl p-1.5 text-[11px] font-medium',
                    theme === def.id ? 'bg-accent/15 text-foreground' : 'text-muted-foreground',
                  )}
                >
                  <ThemeSwatch theme={def} className="h-9 w-9" />
                  <span className="truncate">{def.name}</span>
                </button>
              ))}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
