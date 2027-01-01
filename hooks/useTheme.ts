import { useLayoutEffect, useSyncExternalStore } from 'react';
import { resolveTheme } from '../themes';
import type { Theme } from '../types';

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const subscribe = (onChange: () => void) => {
  darkQuery.addEventListener('change', onChange);
  return () => darkQuery.removeEventListener('change', onChange);
};

/** Applies a theme to the page. index.css does the rest. */
export const useTheme = (theme: Theme): void => {
  const prefersDark = useSyncExternalStore(subscribe, () => darkQuery.matches);
  const { slug, dark } = resolveTheme(theme, prefersDark);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = slug;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    // Colors the browser's own toolbar to match.
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--background').trim());
  }, [slug, dark]);
};
