import { cn } from '@/lib/utils/cn';

interface HeyMynahLogoProps {
  className?: string;
  /** Float the mark in 3D with a light sweep. */
  animated?: boolean;
}

/**
 * The HeyMynah mark: a voice source with three sound arcs radiating from it,
 * set in a rounded tile. The name comes from the mynah, India's talking bird.
 * Colors follow the active theme's accent.
 */
export function HeyMynahMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="HeyMynah">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="hsl(var(--accent))" />
      {/* Voice source */}
      <circle cx="21" cy="32" r="6" fill="hsl(var(--accent-foreground))" />
      {/* Sound arcs */}
      <g fill="none" stroke="hsl(var(--accent-foreground))" strokeLinecap="round" strokeWidth="4.2">
        <path d="M31 24.5a10.5 10.5 0 0 1 0 15" opacity="0.95" />
        <path d="M38 18.5a19 19 0 0 1 0 27" opacity="0.75" />
        <path d="M45 12.5a27.5 27.5 0 0 1 0 39" opacity="0.5" />
      </g>
    </svg>
  );
}

export function HeyMynahLogo({ className, animated = false }: HeyMynahLogoProps) {
  if (!animated) return <HeyMynahMark className={className} />;
  return (
    <div className={cn('logo-3d', className)}>
      <div className="logo-3d-inner relative h-full w-full overflow-hidden rounded-[25%]">
        <HeyMynahMark className="h-full w-full" />
        <span
          aria-hidden="true"
          className="logo-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
      </div>
    </div>
  );
}
