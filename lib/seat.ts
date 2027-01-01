import type { Seat } from './api';

const KEY = 'imposter_seat';
/** Rooms don't outlive a party, so don't try to rejoin one from last week. */
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

/**
 * Remembers which room this phone is in, so that a reload or a locked screen
 * doesn't cost you your place. The tab's own seat comes first, which lets two
 * tabs of one browser sit at the same table.
 */
export const loadSeat = (): Seat | null => {
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const saved = JSON.parse(storage.getItem(KEY) ?? 'null');
      if (saved?.token && Date.now() - saved.savedAt < MAX_AGE_MS) return { code: saved.code, token: saved.token };
    } catch {
      storage.removeItem(KEY);
    }
  }
  return null;
};

export const saveSeat = (seat: Seat): void => {
  const value = JSON.stringify({ ...seat, savedAt: Date.now() });
  sessionStorage.setItem(KEY, value);
  localStorage.setItem(KEY, value);
};

export const clearSeat = (seat: Seat): void => {
  for (const storage of [sessionStorage, localStorage]) {
    if (storage.getItem(KEY)?.includes(`"${seat.token}"`)) storage.removeItem(KEY);
  }
};
