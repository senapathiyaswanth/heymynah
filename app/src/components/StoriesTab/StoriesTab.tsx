import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FloatingGenerateBox } from '@/components/Generation/FloatingGenerateBox';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/stores/playerStore';
import { useStoryStore } from '@/stores/storyStore';
import { StoryContent } from './StoryContent';
import { StoryList } from './StoryList';

export function StoriesTab() {
  const { t } = useTranslation();
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const selectedStoryId = useStoryStore((state) => state.selectedStoryId);
  const setSelectedStoryId = useStoryStore((state) => state.setSelectedStoryId);

  return (
    <div className="-mx-4 flex h-full min-h-0 flex-col overflow-hidden md:-mx-8">
      <div className="relative flex min-h-0 flex-1 gap-6 overflow-hidden">
        {/* Story list — the whole screen on phones until a story is opened */}
        <div
          className={cn(
            'min-h-0 w-full shrink-0 flex-col overflow-hidden md:flex md:max-w-[340px]',
            selectedStoryId ? 'hidden' : 'flex',
          )}
        >
          <StoryList />
        </div>

        {/* Story content with the composer docked beneath it */}
        <div
          className={cn(
            'min-h-0 flex-1 flex-col overflow-hidden px-4 md:flex md:pl-0 md:pr-8',
            selectedStoryId ? 'flex' : 'hidden',
          )}
        >
          <button
            type="button"
            onClick={() => setSelectedStoryId(null)}
            className="mb-1 flex min-h-9 items-center gap-1 self-start pr-3 text-sm font-semibold text-muted-foreground hover:text-foreground md:hidden"
          >
            <ChevronLeft className="h-4 w-4" />
            {t('nav.stories')}
          </button>
          <div className="flex min-h-0 flex-1 flex-col">
            <StoryContent />
          </div>
          <FloatingGenerateBox showVoiceSelector variant="docked" isPlayerOpen={!!audioUrl} />
        </div>
      </div>
    </div>
  );
}
