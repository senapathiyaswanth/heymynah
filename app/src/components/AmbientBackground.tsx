import { useEffect, useRef } from 'react';
import { getTheme } from '@/lib/themes';
import { cn } from '@/lib/utils/cn';
import { resolveThemeId, useUIStore } from '@/stores/uiStore';

const POINTS = 420;
const FRAME_MS = 1000 / 30;

/** Even distribution of points on a unit sphere (Fibonacci lattice). */
function fibonacciSphere(n: number): Array<[number, number, number]> {
  const pts: Array<[number, number, number]> = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return pts;
}

function readHsl(name: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || '0 0% 100%';
}

/**
 * A rotating particle sphere that breathes like a voice waveform, rendered in
 * true 3D perspective on a 2D canvas. Pauses when the window is hidden and is
 * skipped entirely for users who prefer reduced motion.
 */
function VoiceSphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useUIStore((s) => s.theme);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-reads token colors when the theme changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pts = fibonacciSphere(POINTS);
    // Theme tokens are applied in an effect too; read them on the next frame.
    let c1 = readHsl('--accent');
    let c2 = readHsl('--accent-2');
    const colorTimer = window.setTimeout(() => {
      c1 = readHsl('--accent');
      c2 = readHsl('--accent-2');
    }, 50);

    let raf = 0;
    let last = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;
      const rotY = t * 0.25;
      const rotX = Math.sin(t * 0.15) * 0.35 + 0.35;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < pts.length; i++) {
        const [px, py, pz] = pts[i];
        // Waveform displacement: ripples travel over latitude like sound.
        const wave = 1 + 0.07 * Math.sin(py * 9 + t * 2.4) * Math.cos(px * 4 - t * 1.3);
        let x = px * wave;
        let y = py * wave;
        let z = pz * wave;
        // Rotate around Y, then X.
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        x = x1;
        y = y1;
        z = z2;
        const persp = 2.6 / (2.6 - z);
        const sx = cx + x * radius * persp;
        const sy = cy + y * radius * persp;
        const depth = (z + 1) / 2; // 0 back … 1 front
        const size = 0.6 + depth * 1.8;
        ctx.fillStyle = `hsl(${i % 3 === 0 ? c2 : c1} / ${0.12 + depth * 0.75})`;
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      t += (now - last || FRAME_MS) / 1000;
      last = now;
      draw();
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduceMotion) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    if (reduceMotion) {
      t = 1.2;
      window.setTimeout(draw, 60);
    } else {
      raf = requestAnimationFrame(loop);
    }
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(colorTimer);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute -right-[12vmin] -bottom-[14vmin] h-[62vmin] w-[62vmin] opacity-60"
    />
  );
}

/** Fixed, non-interactive light field behind the whole app; intensity follows the theme. */
export function AmbientBackground() {
  const theme = useUIStore((s) => s.theme);
  const ambient = getTheme(resolveThemeId(theme)).style.ambient;
  if (ambient === 'off') return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 z-0 overflow-hidden',
        ambient === 'subtle' && 'opacity-40',
      )}
    >
      <div className="ambient-orb ambient-orb-1 -left-[10vw] -top-[15vh] h-[55vh] w-[45vw]" />
      <div className="ambient-orb ambient-orb-2 -right-[8vw] top-[30vh] h-[50vh] w-[40vw]" />
      <div className="ambient-orb ambient-orb-3 bottom-[-20vh] left-[25vw] h-[45vh] w-[40vw]" />
      {ambient === 'full' && (
        <>
          <div className="ambient-grid" />
          <VoiceSphere />
        </>
      )}
    </div>
  );
}
