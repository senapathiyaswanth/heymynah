import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Cloud, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import i18n from '@/i18n';
import { apiClient } from '@/lib/api/client';
import { SettingRow, SettingSection } from './SettingRow';

// "Log in with browser" device pairing. The backend opens the system browser
// and completes the code exchange; here we just kick it off and poll status
// until the link goes live. The API key never touches the frontend.
export function CloudSection() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [polling, setPolling] = useState(false);

  const { data: status } = useQuery({
    queryKey: ['cloud-status'],
    queryFn: () => apiClient.getCloudStatus(),
    refetchInterval: polling ? 2000 : false,
  });

  const connected = status?.connected ?? false;

  // Once the browser flow completes, stop polling and celebrate.
  useEffect(() => {
    if (connected && polling) {
      setPolling(false);
      toast({
        title: i18n.t('toasts.cloud.connected'),
        description: i18n.t('toasts.cloud.connectedBody', {
          name: status?.device_name ?? i18n.t('toasts.cloud.thisDevice'),
        }),
      });
    }
  }, [connected, polling, status?.device_name, toast]);

  // Give up after two minutes so an abandoned browser flow doesn't leave the
  // button stuck on "Waiting for browser…". The backend state stays valid for
  // ten, so the user can simply start again.
  useEffect(() => {
    if (!polling) return;
    const timeoutId = window.setTimeout(() => {
      setPolling(false);
      toast({
        title: i18n.t('toasts.cloud.timedOut'),
        description: i18n.t('toasts.cloud.timedOutBody'),
        variant: 'destructive',
      });
    }, 120_000);
    return () => window.clearTimeout(timeoutId);
  }, [polling, toast]);

  const startLogin = useMutation({
    mutationFn: () => apiClient.startCloudLogin(),
    onSuccess: () => {
      setPolling(true);
      toast({
        title: i18n.t('toasts.cloud.continueInBrowser'),
        description: i18n.t('toasts.cloud.continueInBrowserBody'),
      });
    },
    onError: (error: Error) =>
      toast({
        title: i18n.t('toasts.cloud.signInFailed'),
        description: error.message,
        variant: 'destructive',
      }),
  });

  const disconnect = useMutation({
    mutationFn: () => apiClient.disconnectCloud(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cloud-status'] });
      toast({
        title: i18n.t('toasts.cloud.disconnected'),
        description: i18n.t('toasts.cloud.disconnectedBody'),
      });
    },
    onError: (error: Error) =>
      toast({
        title: i18n.t('toasts.cloud.disconnectFailed'),
        description: error.message,
        variant: 'destructive',
      }),
  });

  const busy = startLogin.isPending || polling;

  return (
    <SettingSection title="HeyMynah Cloud" description={t('settings.cloud.description')}>
      <SettingRow
        title={connected ? t('settings.cloud.connected') : t('settings.cloud.account')}
        description={
          connected
            ? `${t('settings.cloud.linkedAs', { device: status?.device_name ?? t('toasts.cloud.thisDevice') })}${
                status?.key_prefix ? ` · ${status.key_prefix}…` : ''
              }`
            : t('settings.cloud.loginHint')
        }
        action={
          connected ? (
            <Button
              disabled={disconnect.isPending}
              onClick={() => disconnect.mutate()}
              size="sm"
              variant="outline"
            >
              {disconnect.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  {t('settings.cloud.disconnecting')}
                </>
              ) : (
                t('settings.cloud.disconnect')
              )}
            </Button>
          ) : (
            <Button disabled={busy} onClick={() => startLogin.mutate()} size="sm">
              {busy ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  {polling ? t('settings.cloud.waiting') : t('settings.cloud.opening')}
                </>
              ) : (
                <>
                  <Cloud className="h-3.5 w-3.5 mr-1.5" />
                  {t('settings.cloud.login')}
                </>
              )}
            </Button>
          )
        }
      />

      {connected && (
        <SettingRow title={t('settings.cloud.manage')} description={t('settings.cloud.manageHint')}>
          <a
            className="text-sm text-accent hover:underline"
            href={status?.dashboard_url ?? 'https://heymynah.app/account'}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('settings.cloud.dashboard')}
          </a>
        </SettingRow>
      )}
    </SettingSection>
  );
}
