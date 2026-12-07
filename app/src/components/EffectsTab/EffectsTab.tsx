import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils/cn';
import { useEffectsStore } from '@/stores/effectsStore';
import { EffectsDetail } from './EffectsDetail';
import { EffectsList } from './EffectsList';

export function EffectsTab() {
  const { t } = useTranslation();
  const selectedPresetId = useEffectsStore((s) => s.selectedPresetId);
  const isCreatingNew = useEffectsStore((s) => s.isCreatingNew);
  const setSelectedPresetId = useEffectsStore((s) => s.setSelectedPresetId);
  const setIsCreatingNew = useEffectsStore((s) => s.setIsCreatingNew);
  // Phones show the editor full screen once a preset is open.
  const detailOpen = !!selectedPresetId || isCreatingNew;

  return (
    <div className="-mx-4 flex h-full min-h-0 flex-col overflow-hidden md:-mx-8">
      <div className="flex min-h-0 flex-1 gap-6 overflow-hidden">
        {/* Left - Presets list */}
        <div
          className={cn(
            'min-h-0 w-full shrink-0 flex-col md:flex md:max-w-[340px]',
            detailOpen ? 'hidden' : 'flex',
          )}
        >
          <EffectsList />
        </div>

        {/* Right - Detail / editor */}
        <div
          className={cn(
            'min-h-0 flex-1 flex-col px-4 md:flex md:pl-0 md:pr-8',
            detailOpen ? 'flex' : 'hidden',
          )}
        >
          <button
            type="button"
            onClick={() => {
              setSelectedPresetId(null);
              setIsCreatingNew(false);
            }}
            className="mb-1 flex min-h-9 items-center gap-1 self-start pr-3 text-sm font-semibold text-muted-foreground hover:text-foreground md:hidden"
          >
            <ChevronLeft className="h-4 w-4" />
            {t('nav.effects')}
          </button>
          <EffectsDetail />
        </div>
      </div>
    </div>
  );
}
