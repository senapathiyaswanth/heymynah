import { Plus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FloatingGenerateBox } from '@/components/Generation/FloatingGenerateBox';
import { HistoryTable } from '@/components/History/HistoryTable';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { ProfileList } from '@/components/VoiceProfiles/ProfileList';

import { useImportProfile } from '@/lib/hooks/useProfiles';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/stores/playerStore';
import { useUIStore } from '@/stores/uiStore';

export function MainEditor() {
  const { t } = useTranslation();
  const audioUrl = usePlayerStore((state) => state.audioUrl);
  const isPlayerVisible = !!audioUrl;
  const scrollRef = useRef<HTMLDivElement>(null);
  const setDialogOpen = useUIStore((state) => state.setProfileDialogOpen);
  const importProfile = useImportProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importConsent, setImportConsent] = useState(false);
  const { toast } = useToast();

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.heymynah.zip')) {
        toast({
          title: t('main.import.invalidTitle'),
          description: t('main.import.invalidDescription'),
          variant: 'destructive',
        });
        return;
      }
      setSelectedFile(file);
      setImportConsent(false);
      setImportDialogOpen(true);
    }
  };

  const handleImportConfirm = () => {
    if (selectedFile) {
      importProfile.mutate(
        { file: selectedFile, cloneConsent: importConsent },
        {
          onSuccess: () => {
            setImportDialogOpen(false);
            setSelectedFile(null);
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
            toast({
              title: t('main.import.successTitle'),
              description: t('main.import.successDescription'),
            });
          },
          onError: (error) => {
            toast({
              title: t('main.import.failedTitle'),
              description: error.message,
              variant: 'destructive',
            });
          },
        },
      );
    }
  };

  return (
    <div
      ref={scrollRef}
      className={cn(
        'flex h-full min-h-0 flex-col gap-6 overflow-x-hidden overflow-y-auto pb-6',
        'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8 lg:overflow-hidden lg:pb-0',
        isPlayerVisible && 'pb-32 lg:pb-0',
      )}
    >
      {/* Create: header, voices, composer */}
      <section
        className={cn(
          'flex shrink-0 flex-col gap-5 lg:min-h-0 lg:overflow-x-hidden lg:overflow-y-auto lg:pb-6',
          isPlayerVisible && 'lg:pb-32',
        )}
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold md:text-3xl">{t('speak.title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('speak.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleImportClick}
              aria-label={t('main.importVoice')}
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">{t('main.importVoice')}</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".heymynah.zip"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              {t('main.createVoice')}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="px-1 text-sm font-bold text-muted-foreground">{t('speak.voices')}</h2>
          <ProfileList variant="strip" />
        </div>

        <FloatingGenerateBox variant="inline" isPlayerOpen={!!audioUrl} />
      </section>

      {/* Timeline */}
      <section className="flex min-h-[60vh] flex-col gap-2 lg:min-h-0">
        <h2 className="px-1 text-sm font-bold text-muted-foreground">{t('speak.timeline')}</h2>
        <div className="flex min-h-0 flex-1 flex-col">
          <HistoryTable />
        </div>
      </section>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('main.import.dialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('main.import.dialogDescription', { name: selectedFile?.name })}
            </DialogDescription>
          </DialogHeader>
          <label htmlFor="import-consent" className="flex cursor-pointer items-start gap-3 text-sm">
            <Checkbox
              id="import-consent"
              checked={importConsent}
              onCheckedChange={(checked) => setImportConsent(checked === true)}
              className="mt-0.5"
            />
            <span>{t('profileForm.consent.label')}</span>
          </label>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setImportDialogOpen(false);
                setSelectedFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleImportConfirm}
              disabled={importProfile.isPending || !selectedFile || !importConsent}
            >
              {importProfile.isPending ? t('main.import.importing') : t('main.import.action')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
