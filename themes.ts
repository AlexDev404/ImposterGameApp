import { Theme } from './types';

/** The colors themselves live in index.css, keyed by slug. */
interface ThemeInfo {
  name: string;
  slug: string;
  dark: boolean;
}

const LIGHT: ThemeInfo = { name: 'Light', slug: 'light', dark: false };
const DARK: ThemeInfo = { name: 'Dark', slug: 'dark', dark: true };

export const themes: Record<Exclude<Theme, Theme.System>, ThemeInfo> = {
  [Theme.Light]: LIGHT,
  [Theme.Dark]: DARK,
  [Theme.Midnight]: { name: 'Midnight', slug: 'midnight', dark: true },
  [Theme.Forest]: { name: 'Forest', slug: 'forest', dark: true },
  [Theme.Terminal]: { name: 'Terminal', slug: 'terminal', dark: true },
  [Theme.Sunset]: { name: 'Sunset', slug: 'sunset', dark: true },
  [Theme.Bubblegum]: { name: 'Bubblegum', slug: 'bubblegum', dark: false },
};

/** Turns a saved setting into colors. System, or anything unknown, follows the device. */
export const resolveTheme = (theme: Theme, prefersDark: boolean): ThemeInfo =>
  themes[theme as Exclude<Theme, Theme.System>] ?? (prefersDark ? DARK : LIGHT);
