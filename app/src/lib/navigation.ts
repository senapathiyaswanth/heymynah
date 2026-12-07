import {
  AudioWaveform,
  Clapperboard,
  Cpu,
  Ear,
  type LucideIcon,
  Settings2,
  SlidersHorizontal,
  UsersRound,
} from 'lucide-react';

export interface NavItem {
  id: string;
  path: string;
  icon: LucideIcon;
  labelKey: string;
}

/** Sections shown in the desktop top bar, in order. */
export const PRIMARY_NAV: NavItem[] = [
  { id: 'speak', path: '/', icon: AudioWaveform, labelKey: 'nav.speak' },
  { id: 'voices', path: '/voices', icon: UsersRound, labelKey: 'nav.voices' },
  { id: 'stories', path: '/stories', icon: Clapperboard, labelKey: 'nav.stories' },
  { id: 'listen', path: '/captures', icon: Ear, labelKey: 'nav.listen' },
  { id: 'effects', path: '/effects', icon: SlidersHorizontal, labelKey: 'nav.effects' },
  { id: 'models', path: '/models', icon: Cpu, labelKey: 'nav.models' },
];

export const SETTINGS_NAV: NavItem = {
  id: 'settings',
  path: '/settings',
  icon: Settings2,
  labelKey: 'nav.settings',
};

/** Phone dock: two tabs, the center Listen button, one tab, then "More". */
export const DOCK_LEFT = [PRIMARY_NAV[0], PRIMARY_NAV[1]];
export const DOCK_CENTER = PRIMARY_NAV[3];
export const DOCK_RIGHT = [PRIMARY_NAV[2]];
export const DOCK_MORE = [PRIMARY_NAV[4], PRIMARY_NAV[5], SETTINGS_NAV];
