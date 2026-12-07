import { Info, Mic, Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { isProfileCompatibleWithEngine } from '@/components/Generation/EngineModelSelector';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useProfiles } from '@/lib/hooks/useProfiles';
import { cn } from '@/lib/utils/cn';
import { useUIStore } from '@/stores/uiStore';
import { ProfileCard } from './ProfileCard';
import { ProfileForm } from './ProfileForm';

/** `strip`: one horizontally scrolling row (Speak page). `grid`: wraps into columns. */
export function ProfileList({ variant = 'grid' }: { variant?: 'grid' | 'strip' }) {
  const { t } = useTranslation();
  const { data: profiles, isLoading, error } = useProfiles();
  const setDialogOpen = useUIStore((state) => state.setProfileDialogOpen);
  const selectedEngine = useUIStore((state) => state.selectedEngine);
  const selectedProfileId = useUIStore((state) => state.selectedProfileId);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Scroll to the selected profile after engine/sort changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: selectedEngine re-sorts the strip, so it is a trigger
  useEffect(() => {
    if (!selectedProfileId) return;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const rafId = requestAnimationFrame(() => {
      const el = cardRefs.current.get(selectedProfileId);
      if (!el) return;

      // Temporarily apply scroll-margin so it doesn't land flush at the top
      el.style.scrollMarginTop = '180px';
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      timeoutId = setTimeout(() => {
        el.style.scrollMarginTop = '';
      }, 500);
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [selectedProfileId, selectedEngine]);

  if (isLoading) {
    return null;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-destructive">
          {t('profiles.list.errorLoading', { message: error.message })}
        </div>
      </div>
    );
  }

  const allProfiles = profiles || [];

  /** Whether a profile is supported by the currently selected engine. */
  const isSupported = (p: (typeof allProfiles)[number]) =>
    isProfileCompatibleWithEngine(p, selectedEngine);

  // Sort so supported profiles come first
  const sortedProfiles = [...allProfiles].sort(
    (a, b) => (isSupported(a) ? 0 : 1) - (isSupported(b) ? 0 : 1),
  );

  const hasUnsupported = sortedProfiles.some((p) => !isSupported(p));

  return (
    <div className="flex flex-col">
      <div className="shrink-0">
        {allProfiles.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Mic className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">{t('profiles.list.empty')}</p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                {t('profiles.list.createVoice')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div
            className={cn(
              'flex gap-3 overflow-x-auto p-1 pb-2',
              variant === 'strip'
                ? 'snap-x snap-mandatory scroll-px-1'
                : 'lg:grid lg:grid-cols-3 lg:auto-rows-auto lg:overflow-x-visible lg:pb-[150px]',
            )}
          >
            {sortedProfiles.map((profile) => (
              <div
                key={profile.id}
                className={cn(
                  'w-[190px] shrink-0 snap-start',
                  variant === 'grid' && 'lg:w-auto lg:shrink',
                )}
                ref={(el) => {
                  if (el) cardRefs.current.set(profile.id, el);
                  else cardRefs.current.delete(profile.id);
                }}
              >
                <ProfileCard profile={profile} disabled={!isSupported(profile)} />
              </div>
            ))}
            {variant === 'strip' && (
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="key-3d flex h-[162px] w-[130px] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-xl border-dashed text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                <span className="btn-3d flex h-10 w-10 items-center justify-center rounded-full">
                  <Plus className="h-5 w-5" />
                </span>
                {t('profiles.list.newVoice')}
              </button>
            )}
            {hasUnsupported && variant === 'grid' && (
              <div className="col-span-full flex items-center gap-2 text-xs text-muted-foreground py-2">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>{t('profiles.list.unsupportedNote')}</span>
              </div>
            )}
          </div>
        )}
      </div>
      {hasUnsupported && variant === 'strip' && allProfiles.length > 0 && (
        <div className="flex items-center gap-2 px-1 pt-1 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>{t('profiles.list.unsupportedNote')}</span>
        </div>
      )}

      <ProfileForm />
    </div>
  );
}
