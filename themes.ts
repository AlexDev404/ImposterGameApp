import { Theme } from './types';

/** The colors themselves live in index.css, keyed by slug. */
export const themes: Record<Theme, { name: string; slug: string; dark: boolean }> = {
  [Theme.Codex]: { name: 'Terminal', slug: 'terminal', dark: true },
  [Theme.Classic]: { name: 'Classic', slug: 'classic', dark: true },
  [Theme.Forest]: { name: 'Forest', slug: 'forest', dark: true },
  [Theme.Daylight]: { name: 'Daylight', slug: 'daylight', dark: false },
};
