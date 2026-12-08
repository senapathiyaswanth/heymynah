/**
 * Automatic updates run only in builds made with `VITE_UPDATER_ENABLED=true`, which a
 * release sets once its updater signing key is configured. Other builds never contact
 * GitHub for updates (an unsigned update could not be installed anyway).
 */
export const UPDATER_ENABLED = import.meta.env.VITE_UPDATER_ENABLED === 'true';
