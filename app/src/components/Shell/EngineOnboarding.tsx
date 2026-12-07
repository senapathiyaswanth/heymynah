import { useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Loader2, PlugZap } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HeyMynahLogo } from '@/components/HeyMynahLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { useServerStore } from '@/stores/serverStore';

type OS = 'windows' | 'unix';

function detectOS(): OS {
  if (typeof navigator === 'undefined') return 'unix';
  return /windows/i.test(navigator.userAgent) ? 'windows' : 'unix';
}

function CommandBlock({ command }: { command: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-start gap-2 rounded-xl border bg-background/60 p-3">
      <code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-mono text-xs leading-relaxed">
        {command}
      </code>
      <button
        type="button"
        aria-label={t('engine.onboarding.copy')}
        onClick={() => {
          navigator.clipboard
            ?.writeText(command)
            .then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            })
            .catch(() => {});
        }}
        className="key-3d flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
      >
        {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

/**
 * Shown by the web build when no engine answers. The engine runs on the
 * user's own machine; this explains how to start it and where to point the app.
 */
export function EngineOnboarding({
  onSkip,
  locked = false,
}: {
  onSkip: () => void;
  locked?: boolean;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const serverUrl = useServerStore((s) => s.serverUrl);
  const setServerUrl = useServerStore((s) => s.setServerUrl);
  const accessToken = useServerStore((s) => s.accessToken);
  const setAccessToken = useServerStore((s) => s.setAccessToken);
  const [os, setOs] = useState<OS>(detectOS);
  const [address, setAddress] = useState(serverUrl);
  const [token, setToken] = useState(accessToken);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const command =
    os === 'windows'
      ? `.\\scripts\\start-engine.ps1 -AllowOrigin ${origin}`
      : `./scripts/start-engine.sh --allow-origin ${origin}`;

  const connect = () => {
    const url = address.trim().replace(/\/+$/, '');
    if (url) setServerUrl(url);
    setAccessToken(token);
    // Recheck now: covers both the probe and the health query.
    queryClient.invalidateQueries({ queryKey: ['server'] });
  };

  return (
    <div className="flex h-full min-h-0 justify-center overflow-y-auto py-2">
      <div className="glass my-auto h-fit w-full max-w-2xl rounded-[calc(var(--radius)+0.75rem)] p-5 md:p-8">
        <div className="flex items-center gap-3">
          <HeyMynahLogo animated={false} className="h-10 w-10 shrink-0" />
          <h1 className="text-xl font-semibold md:text-2xl">{t('engine.onboarding.title')}</h1>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {t('engine.onboarding.intro')}
        </p>
        {locked && (
          <p className="mt-4 rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm">
            {t('engine.onboarding.locked')}
          </p>
        )}

        <ol className="mt-6 flex flex-col gap-6">
          <li className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">1. {t('engine.onboarding.step1')}</h2>
              <div className="flex rounded-pill bg-foreground/[0.05] p-0.5 text-xs font-semibold">
                {(['windows', 'unix'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setOs(value)}
                    aria-pressed={os === value}
                    className={cn(
                      'rounded-pill px-3 py-1',
                      os === value ? 'btn-3d' : 'text-muted-foreground',
                    )}
                  >
                    {value === 'windows' ? 'Windows' : 'macOS / Linux'}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{t('engine.onboarding.step1Hint')}</p>
            <CommandBlock command={command} />
          </li>

          <li className="flex flex-col gap-3">
            <h2 className="text-sm font-bold">2. {t('engine.onboarding.step2')}</h2>
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                connect();
              }}
            >
              <Input
                id="engine-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="http://127.0.0.1:17493"
                className="h-10 flex-1 font-mono text-sm"
                inputMode="url"
                autoCapitalize="off"
                autoCorrect="off"
              />
              <Input
                id="engine-token"
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={t('engine.onboarding.tokenPlaceholder')}
                aria-label={t('engine.onboarding.tokenLabel')}
                autoComplete="off"
                className="h-10 font-mono text-sm sm:max-w-[220px]"
              />
              <Button type="submit">
                <PlugZap className="h-4 w-4" />
                {t('engine.onboarding.connect')}
              </Button>
            </form>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
              {t('engine.onboarding.waiting')}
            </p>
          </li>
        </ol>

        <div className="mt-6 rounded-xl border border-dashed p-3 text-xs leading-relaxed text-muted-foreground">
          {t('engine.onboarding.browserTip')}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onSkip}>
            {t('engine.onboarding.skip')}
          </Button>
        </div>
      </div>
    </div>
  );
}
