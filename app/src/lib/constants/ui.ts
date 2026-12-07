/**
 * UI layout constants for safe area padding
 */

const isWindows = typeof navigator !== 'undefined' && navigator.userAgent.includes('Windows');
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/**
 * Top safe area padding - height of the drag region bar in the desktop app.
 * On macOS this accounts for the overlay titlebar (48px); browsers need none.
 */
export const TOP_SAFE_AREA_PADDING = !isTauri ? 'pt-0' : isWindows ? 'pt-8' : 'pt-12';

/**
 * Bottom safe area padding - height of the audio player
 * Corresponds to Tailwind's pb-32 (8rem / 128px)
 */
export const BOTTOM_SAFE_AREA_PADDING = 'pb-32';
