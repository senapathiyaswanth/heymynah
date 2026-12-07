import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useEngineState, useServerHealth } from '@/lib/hooks/useServer';
import { cn } from '@/lib/utils/cn';

/** Live engine indicator: green with the compute device when online, red when unreachable. */
export function EngineStatus({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { data: health } = useServerHealth();
  const state = useEngineState();

  const isLoading = state === undefined;
  const online = state === 'online';
  // Until /health reports the hardware, don't guess.
  const device = !health
    ? '…'
    : health.gpu_available
      ? (health.backend_variant ?? 'gpu').toUpperCase()
      : t('engine.cpu');
  const label = isLoading
    ? t('engine.connecting')
    : online
      ? device
      : state === 'locked'
        ? t('engine.locked')
        : t('engine.offline');

  return (
    <Link
      to="/settings"
      title={online ? (health?.gpu_type ?? label) : t('engine.offlineHint')}
      className={cn(
        'key-3d inline-flex h-9 items-center gap-2 rounded-pill px-3 text-xs font-semibold',
        !online && !isLoading && 'text-destructive',
      )}
    >
      <span className="relative flex h-2.5 w-2.5">
        {online && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
        )}
        <span
          className={cn(
            'relative inline-flex h-2.5 w-2.5 rounded-full',
            isLoading ? 'bg-amber-400' : online ? 'bg-emerald-400' : 'bg-destructive',
          )}
        />
      </span>
      {!compact && (
        <span className="tabular-nums">
          {t('engine.label')} · {label}
        </span>
      )}
    </Link>
  );
}
