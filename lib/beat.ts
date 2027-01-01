/** The beat of the music that's playing, for anything that moves along with it. */
export interface Beat {
  /** When the first beat was heard, on the clock of performance.now(). */
  startedAt: number;
  msPerBeat: number;
}

let beat: Beat | null = null;
const listeners = new Set<() => void>();

export const getBeat = (): Beat | null => beat;

export const setBeat = (next: Beat | null): void => {
  beat = next;
  for (const listener of listeners) listener();
};

export const onBeatChange = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
