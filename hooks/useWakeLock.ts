import { useEffect } from 'react';

/** Keeps the screen on. Browsers only allow this over HTTPS or on localhost; elsewhere it does nothing. */
export const useWakeLock = (): void => {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let active = true;
    const request = async () => {
      if (document.visibilityState !== 'visible' || !navigator.wakeLock) return;
      try {
        const granted = await navigator.wakeLock.request('screen');
        if (active) lock = granted;
        else void granted.release();
      } catch {
        // Denied, e.g. in battery saver mode. Nothing depends on it.
      }
    };
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, []);
};
