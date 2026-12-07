import { Check, Monitor, Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FAMILY_LABELS, type ThemeDefinition, themesByFamily } from '@/lib/themes';
import { cn } from '@/lib/utils/cn';
import { useUIStore } from '@/stores/uiStore';

export function ThemeSwatch({ theme, className }: { theme: ThemeDefinition; className?: string }) {
  const p = theme.palette;
  return (
    <span
      className={cn('h-6 w-6 shrink-0 rounded-full', className)}
      style={{
        background: `radial-gradient(circle at 30% 25%, hsl(0 0% 100% / 0.5), transparent 45%),
          linear-gradient(135deg, hsl(${p.accent}), hsl(${p['accent-2']}))`,
        boxShadow: `inset 0 -2px 3px hsl(0 0% 0% / 0.25), 0 0 0 2px hsl(${p.background})`,
      }}
    />
  );
}

/** Compact popover for switching themes from anywhere. */
export function ThemeSwitcher({
  side = 'bottom',
  align = 'end',
}: {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
}) {
  const { t } = useTranslation();
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const label = t('settings.theme.label');

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={label}
          aria-label={label}
          className="key-3d flex h-9 w-9 items-center justify-center rounded-pill text-muted-foreground hover:text-foreground"
        >
          <Palette className="h-[18px] w-[18px]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={10}
        className="max-h-[70dvh] w-72 overflow-y-auto rounded-2xl p-2 scroll-themed"
      >
        {themesByFamily().map(([family, themes]) => (
          <div key={family} className="pb-1">
            <div className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
              {FAMILY_LABELS[family]}
            </div>
            {themes.map((def) => {
              const active = theme === def.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => setTheme(def.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition-colors',
                    active ? 'bg-accent/15 text-foreground' : 'hover:bg-muted/60',
                  )}
                >
                  <ThemeSwatch theme={def} />
                  <span className="flex-1">{def.name}</span>
                  {def.mode === 'light' && (
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      {t('settings.theme.options.light')}
                    </span>
                  )}
                  {active && <Check className="h-4 w-4 text-accent" />}
                </button>
              );
            })}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setTheme('system')}
          className={cn(
            'mt-1 flex w-full items-center gap-3 rounded-xl border-t border-border/60 px-2 py-2 text-left text-sm transition-colors',
            theme === 'system' ? 'bg-accent/15' : 'hover:bg-muted/60',
          )}
        >
          <Monitor className="h-5 w-5 shrink-0 text-muted-foreground" />
          <span className="flex-1">{t('settings.theme.options.system')}</span>
          {theme === 'system' && <Check className="h-4 w-4 text-accent" />}
        </button>
      </PopoverContent>
    </Popover>
  );
}
