import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Progress } from '@/components/ui/progress';
import { ToastAction } from '@/components/ui/toast';
import { useToast } from '@/components/ui/use-toast';
import { apiClient } from '@/lib/api/client';
import type { ModelProgress } from '@/lib/api/types';
import { useServerStore } from '@/stores/serverStore';

interface UseModelDownloadToastOptions {
  modelName: string;
  displayName: string;
  enabled?: boolean;
  onComplete?: () => void;
  onError?: (error: string) => void;
}

/**
 * Hook to show and update a toast notification with model download progress.
 * Subscribes to Server-Sent Events for real-time progress updates; the toast
 * offers a Cancel button while the download runs.
 */
export function useModelDownloadToast({
  modelName,
  displayName,
  enabled = false,
  onComplete,
  onError,
}: UseModelDownloadToastOptions) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const serverUrl = useServerStore((state) => state.serverUrl);
  const toastIdRef = useRef<string | null>(null);
  // biome-ignore lint: Using any for toast update ref to handle complex toast types
  const toastUpdateRef = useRef<any>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  // Callers often pass inline callbacks; keep the latest without restarting the stream.
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);
  onCompleteRef.current = onComplete;
  onErrorRef.current = onError;

  const formatBytes = useCallback((bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / k ** i).toFixed(1)} ${sizes[i]}`;
  }, []);

  useEffect(() => {
    if (!enabled || !serverUrl || !modelName) return;

    const cancelAction = (
      <ToastAction
        altText={t('downloadToast.cancel')}
        onClick={() => {
          apiClient.cancelDownload(modelName).catch(() => {});
        }}
      >
        {t('downloadToast.cancel')}
      </ToastAction>
    );

    const toastResult = toast({
      title: displayName,
      description: (
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{t('downloadToast.connecting')}</span>
        </div>
      ),
      action: cancelAction,
      duration: Infinity, // Don't auto-dismiss, we'll handle it manually
    });
    toastIdRef.current = toastResult.id;
    toastUpdateRef.current = toastResult.update;

    const eventSource = new EventSource(`${serverUrl}/models/progress/${modelName}`);

    eventSource.onmessage = (event) => {
      let progress: ModelProgress;
      try {
        progress = JSON.parse(event.data) as ModelProgress;
      } catch (error) {
        console.error('Error parsing progress event:', error);
        return;
      }
      if (!toastIdRef.current || !toastUpdateRef.current) return;

      const isComplete = progress.status === 'complete' || progress.progress >= 100;
      const isError = progress.status === 'error';
      const isCancelled = isError && progress.error === 'Download cancelled';

      if (isComplete || isError) {
        eventSource.close();
        eventSourceRef.current = null;
        toastUpdateRef.current({
          title: (
            <div className="flex items-center gap-2">
              {isComplete ? (
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              ) : (
                <XCircle className="h-4 w-4 text-destructive" />
              )}
              <span>{displayName}</span>
            </div>
          ),
          description: isComplete
            ? t('downloadToast.complete')
            : isCancelled
              ? t('downloadToast.cancelled')
              : t('downloadToast.failed', { error: progress.error || '' }),
          action: undefined,
          duration: isComplete || isCancelled ? 3000 : 8000,
        });
        if (isComplete) onCompleteRef.current?.();
        else onErrorRef.current?.(progress.error || 'Unknown error');
        return;
      }

      const progressText =
        progress.total > 0
          ? `${formatBytes(progress.current)} / ${formatBytes(progress.total)} (${progress.progress.toFixed(1)}%)`
          : '';
      const statusText =
        progress.status === 'extracting'
          ? t('downloadToast.extracting')
          : progress.filename || t('downloadToast.downloading');

      toastUpdateRef.current({
        title: (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{displayName}</span>
          </div>
        ),
        description: (
          <div className="space-y-2">
            <div className="text-sm">{statusText}</div>
            {progress.total > 0 && (
              <>
                <Progress value={progress.progress} className="h-2" />
                <div className="text-xs text-muted-foreground">{progressText}</div>
              </>
            )}
          </div>
        ),
        duration: Infinity,
      });
    };

    eventSource.onerror = () => {
      eventSource.close();
      eventSourceRef.current = null;
      if (toastIdRef.current && toastUpdateRef.current) {
        toastUpdateRef.current({
          title: displayName,
          description: t('downloadToast.trackingFailed'),
          variant: 'destructive',
          action: undefined,
          duration: 5000,
        });
        toastIdRef.current = null;
        toastUpdateRef.current = null;
      }
    };

    eventSourceRef.current = eventSource;

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      // The toast itself stays: it may still be showing the final state.
    };
  }, [enabled, serverUrl, modelName, displayName, toast, formatBytes, t]);

  return {
    isTracking: enabled && eventSourceRef.current !== null,
  };
}
