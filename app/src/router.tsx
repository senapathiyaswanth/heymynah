import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { useEffect } from 'react';
import { AppFrame } from '@/components/AppFrame/AppFrame';
import { MainEditor } from '@/components/MainEditor/MainEditor';
import { EngineGate } from '@/components/Shell/EngineGate';
import { ErrorScreen, NotFoundScreen } from '@/components/Shell/ErrorScreens';
import { MobileDock } from '@/components/Shell/MobileDock';
import { TopBar } from '@/components/Shell/TopBar';
import { Toaster } from '@/components/ui/toaster';
import { useGenerationProgress } from '@/lib/hooks/useGenerationProgress';
import { useModelDownloadToast } from '@/lib/hooks/useModelDownloadToast';
import { MODEL_DISPLAY_NAMES, useRestoreActiveTasks } from '@/lib/hooks/useRestoreActiveTasks';

// Every page except the editor is its own chunk, so the first load stays small.
const StoriesTab = lazyRouteComponent(
  () => import('@/components/StoriesTab/StoriesTab'),
  'StoriesTab',
);
const VoicesTab = lazyRouteComponent(() => import('@/components/VoicesTab/VoicesTab'), 'VoicesTab');
const CapturesTab = lazyRouteComponent(
  () => import('@/components/CapturesTab/CapturesTab'),
  'CapturesTab',
);
const EffectsTab = lazyRouteComponent(
  () => import('@/components/EffectsTab/EffectsTab'),
  'EffectsTab',
);
const ModelsTab = lazyRouteComponent(() => import('@/components/ModelsTab/ModelsTab'), 'ModelsTab');
const SettingsLayout = lazyRouteComponent(
  () => import('@/components/ServerTab/ServerTab'),
  'SettingsLayout',
);
const GeneralPage = lazyRouteComponent(
  () => import('@/components/ServerTab/GeneralPage'),
  'GeneralPage',
);
const GenerationPage = lazyRouteComponent(
  () => import('@/components/ServerTab/GenerationPage'),
  'GenerationPage',
);
const CapturesPage = lazyRouteComponent(
  () => import('@/components/ServerTab/CapturesPage'),
  'CapturesPage',
);
const MCPPage = lazyRouteComponent(() => import('@/components/ServerTab/MCPPage'), 'MCPPage');
const GpuPage = lazyRouteComponent(() => import('@/components/ServerTab/GpuPage'), 'GpuPage');
const ChangelogPage = lazyRouteComponent(
  () => import('@/components/ServerTab/ChangelogPage'),
  'ChangelogPage',
);
const LogsPage = lazyRouteComponent(() => import('@/components/ServerTab/LogsPage'), 'LogsPage');
const PrivacyPage = lazyRouteComponent(
  () => import('@/components/ServerTab/PrivacyPage'),
  'PrivacyPage',
);
const AboutPage = lazyRouteComponent(() => import('@/components/ServerTab/AboutPage'), 'AboutPage');

/**
 * Fetch the remaining page chunks once the browser is idle. Navigation is then
 * instant, and the service worker caches them so every page works offline
 * (the engine runs locally, so the app is useful without internet).
 */
function preloadPages() {
  const run = () => {
    for (const page of [
      StoriesTab,
      VoicesTab,
      CapturesTab,
      EffectsTab,
      ModelsTab,
      SettingsLayout,
      GeneralPage,
      GenerationPage,
      CapturesPage,
      MCPPage,
      GpuPage,
      ChangelogPage,
      LogsPage,
      PrivacyPage,
      AboutPage,
    ])
      void page.preload?.();
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}

// Root layout component
function RootLayout() {
  // Monitor active downloads/generations and show toasts for them
  const activeDownloads = useRestoreActiveTasks();

  // Subscribe to SSE for pending generations — handles completion, auto-play, and history refresh
  useGenerationProgress();

  useEffect(preloadPages, []);

  return (
    <AppFrame>
      <div className="relative z-10 flex flex-1 min-h-0 flex-col overflow-hidden">
        <TopBar />

        {/* Phones: leave room for the dock plus the raised mic button above it. */}
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden pb-[calc(var(--dock-h)+1.75rem)] pt-4 md:pb-0 md:pt-5">
          <div className="container mx-auto flex h-full max-w-[1600px] flex-col overflow-hidden px-4 md:px-8">
            <EngineGate>
              <Outlet />
            </EngineGate>
          </div>
        </main>
      </div>

      <MobileDock />

      {/* Show download toasts for any active downloads (from anywhere) */}
      {activeDownloads.map((download) => {
        const displayName = MODEL_DISPLAY_NAMES[download.model_name] || download.model_name;
        return (
          <DownloadToastRestorer
            key={download.model_name}
            modelName={download.model_name}
            displayName={displayName}
          />
        );
      })}

      <Toaster />
    </AppFrame>
  );
}

/**
 * Component that restores a download toast for a specific model.
 */
function DownloadToastRestorer({
  modelName,
  displayName,
}: {
  modelName: string;
  displayName: string;
}) {
  // Use the download toast hook to restore the toast
  useModelDownloadToast({
    modelName,
    displayName,
    enabled: true,
  });

  return null;
}

// Root route with layout
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Index route (main/generate)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: MainEditor,
});

// Stories route
const storiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/stories',
  component: StoriesTab,
});

// Voices route
const voicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/voices',
  component: VoicesTab,
});

// Captures route (prototype — will replace AudioTab once the new flow is ready)
const capturesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/captures',
  component: CapturesTab,
});

// Effects route
const effectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/effects',
  component: EffectsTab,
});

// Models route
const modelsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/models',
  component: ModelsTab,
});

// Settings layout route (parent for sub-tabs)
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsLayout,
});

// Settings sub-routes
const settingsGeneralRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/',
  component: GeneralPage,
});

const settingsGenerationRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/generation',
  component: GenerationPage,
});

const settingsCapturesRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/captures',
  component: CapturesPage,
});

const settingsMCPRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/mcp',
  component: MCPPage,
});

const settingsGpuRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/gpu',
  component: GpuPage,
});

const settingsChangelogRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/changelog',
  component: ChangelogPage,
});

const settingsLogsRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/logs',
  component: LogsPage,
});

const settingsPrivacyRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/privacy',
  component: PrivacyPage,
});

const settingsAboutRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: '/about',
  component: AboutPage,
});

// Redirect old /server path to /settings
const serverRedirectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/server',
  beforeLoad: () => {
    throw redirect({ to: '/settings' });
  },
});

// Route tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  storiesRoute,
  capturesRoute,
  voicesRoute,
  effectsRoute,
  modelsRoute,
  settingsRoute.addChildren([
    settingsGeneralRoute,
    settingsGenerationRoute,
    settingsCapturesRoute,
    settingsMCPRoute,
    settingsGpuRoute,
    settingsLogsRoute,
    settingsChangelogRoute,
    settingsPrivacyRoute,
    settingsAboutRoute,
  ]),
  serverRedirectRoute,
]);

// Create router
export const router = createRouter({
  routeTree,
  // Every page but the editor is its own chunk; fetch it when a link is
  // hovered or focused so navigating still feels instant.
  defaultPreload: 'intent',
  defaultErrorComponent: ErrorScreen,
  defaultNotFoundComponent: NotFoundScreen,
});

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
