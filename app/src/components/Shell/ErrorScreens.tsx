import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full min-h-[50vh] items-center justify-center p-4">
      <div className="glass w-full max-w-md rounded-[calc(var(--radius)+0.5rem)] p-6 text-center">
        {children}
      </div>
    </div>
  );
}

/** Shown when a page throws while rendering, instead of a blank screen. */
export function ErrorScreen({ error }: { error: unknown }) {
  const { t } = useTranslation();
  const message = error instanceof Error ? error.message : String(error ?? '');
  return (
    <Centered>
      <h1 className="text-xl font-semibold">{t('errors.crashTitle')}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t('errors.crashBody')}</p>
      {message && (
        <pre className="mt-4 max-h-32 overflow-auto rounded-lg bg-muted p-3 text-left text-xs text-muted-foreground">
          {message}
        </pre>
      )}
      <div className="mt-5 flex justify-center gap-2">
        <Button variant="outline" asChild>
          <Link to="/">{t('errors.home')}</Link>
        </Button>
        <Button onClick={() => window.location.reload()}>{t('errors.reload')}</Button>
      </div>
    </Centered>
  );
}

/** Shown for URLs that don't match any page. */
export function NotFoundScreen() {
  const { t } = useTranslation();
  return (
    <Centered>
      <h1 className="text-xl font-semibold">{t('errors.notFoundTitle')}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t('errors.notFoundBody')}</p>
      <div className="mt-5 flex justify-center">
        <Button asChild>
          <Link to="/">{t('errors.home')}</Link>
        </Button>
      </div>
    </Centered>
  );
}
