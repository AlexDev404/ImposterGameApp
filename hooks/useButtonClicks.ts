import { useEffect } from 'react';
import { loadSound, playSound } from '../lib/sounds';

/** Makes every button and link on the page click. */
export const useButtonClicks = (isOn: boolean): void => {
  useEffect(() => {
    if (!isOn) return;
    void loadSound('click').catch(() => {});
    const handleClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('button, a[href]')) void playSound('click');
    };
    // On the way down, before the button can disappear or stop the event.
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [isOn]);
};
