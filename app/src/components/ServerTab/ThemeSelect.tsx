import { Check, Monitor } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { FAMILY_LABELS, type ThemeDefinition, themesByFamily } from '@/lib/themes';
import { cn } from '@/lib/utils/cn';
import { type Theme, useUIStore } from '@/stores/uiStore';

const hsl = (v: string, a?: number) => (a === undefined ? `hsl(${v})` : `hsl(${v} / ${a})`);

const PREVIEW_FONT: Record<ThemeDefinition['style']['font'], string> = {
  jakarta: '"Plus Jakarta Sans Variable", sans-serif',
  manrope: '"Manrope Variable", sans-serif',
  grotesk: '"Space Grotesk Variable", sans-serif',
  editorial: '"Fraunces Variable", Georgia, serif',
  mono: '"JetBrains Mono Variable", monospace',
};

/** A miniature of the Speak screen painted with one theme's palette and style. */
function ThemePreview({ theme }: { theme: ThemeDefinition }) {
  const k = theme.palette;
  const st = theme.style;
  const glossy = st.buttons === 'glossy';
  const r = `${Math.min(st.radius, 1) * 0.6}rem`;
  const stage: CSSProperties = {
    background:
      st.ambient === 'off'
        ? hsl(k.background)
        : `radial-gradient(90% 80% at 10% 0%, ${hsl(k['orb-1'], 0.55)}, transparent 60%),
           radial-gradient(80% 70% at 100% 100%, ${hsl(k['orb-2'], 0.45)}, transparent 60%),
           ${hsl(k.background)}`,
    fontFamily: PREVIEW_FONT[st.font],
  };
  const accentFill = glossy
    ? `linear-gradient(180deg, hsl(0 0% 100% / 0.3), transparent 55%), linear-gradient(135deg, ${hsl(k.accent)}, ${hsl(k['accent-2'])})`
    : hsl(k.accent);

  return (
    <div className="relative h-28 overflow-hidden rounded-xl" style={stage} aria-hidden="true">
      {/* Top bar */}
      <div
        className="absolute inset-x-2 top-2 flex h-5 items-center gap-1.5 px-1.5"
        style={{ background: hsl(k.card, Number(k['surface-alpha'])), borderRadius: r }}
      >
        <span className="h-2.5 w-2.5" style={{ background: accentFill, borderRadius: r }} />
        <span className="text-[7px] font-bold tracking-widest" style={{ color: hsl(k.foreground) }}>
          HeyMynah
        </span>
        <span
          className="ml-auto h-2.5 w-7"
          style={{ background: accentFill, borderRadius: st.pill }}
        />
      </div>
      {/* Composer */}
      <div
        className="absolute inset-x-2 top-9 bottom-2 flex flex-col gap-1 p-2 transition-transform duration-500 group-hover:[transform:perspective(500px)_rotateX(8deg)]"
        style={{
          background: hsl(k.card, Number(k['surface-alpha'])),
          border: `1px solid ${hsl(k.border)}`,
          borderRadius: r,
        }}
      >
        <span className="text-[9px] font-semibold" style={{ color: hsl(k.foreground) }}>
          Aa — {theme.name}
        </span>
        <span
          className="h-1.5 w-1/2"
          style={{ background: hsl(k['muted-foreground'], 0.5), borderRadius: r }}
        />
        <div className="mt-auto flex items-center gap-1.5">
          <span
            className="h-4 w-12"
            style={{
              background: accentFill,
              borderRadius: st.pill,
              boxShadow: glossy ? `0 3px 10px -2px ${hsl(k.accent, Number(k.glow))}` : 'none',
            }}
          />
          <span
            className="h-4 w-8"
            style={{
              background: hsl(k.secondary),
              border: `1px solid ${hsl(k.border)}`,
              borderRadius: st.pill,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function ThemeCard({
  selected,
  onSelect,
  title,
  subtitle,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'group key-3d relative flex flex-col gap-2.5 rounded-2xl p-2 text-left outline-none',
        'focus-visible:ring-2 focus-visible:ring-ring',
        selected && 'edge-glow border-transparent',
      )}
    >
      {children}
      <div className="flex items-start justify-between gap-2 px-1 pb-1">
        <div className="min-w-0">
          <div className="text-sm font-semibold leading-tight">{title}</div>
          <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
        </div>
        {selected && (
          <span className="btn-3d flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        )}
      </div>
    </button>
  );
}

/** Theme gallery grouped by family, plus "match system". */
export function ThemeGallery() {
  const { t } = useTranslation();
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const pick = (value: Theme) => setTheme(value);

  return (
    <div className="flex flex-col gap-6">
      {themesByFamily().map(([family, themes]) => (
        // A fieldset, not a heading: the families name sets of options inside
        // the Theme setting rather than sections of the page.
        <fieldset key={family} className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2 p-0 text-sm font-medium text-muted-foreground">
            {FAMILY_LABELS[family]}
          </legend>
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
            {themes.map((def) => (
              <ThemeCard
                key={def.id}
                selected={theme === def.id}
                onSelect={() => pick(def.id)}
                title={def.name}
                subtitle={def.tagline}
              >
                <ThemePreview theme={def} />
              </ThemeCard>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 p-0 text-sm font-medium text-muted-foreground">
          {t('settings.theme.automatic')}
        </legend>
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
          <ThemeCard
            selected={theme === 'system'}
            onSelect={() => pick('system')}
            title={t('settings.theme.options.system')}
            subtitle={t('settings.theme.systemHint')}
          >
            <div className="relative flex h-28 overflow-hidden rounded-xl">
              <div className="flex-1" style={{ background: 'hsl(252 50% 6%)' }} />
              <div className="flex-1" style={{ background: 'hsl(220 20% 97%)' }} />
              <Monitor className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-accent drop-shadow" />
            </div>
          </ThemeCard>
        </div>
      </fieldset>
    </div>
  );
}
