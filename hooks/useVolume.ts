import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { DEFAULT_VOLUME } from '../shared/rules';
import type { RoomView, Volume } from '../shared/protocol';
import { sendVolume } from '../lib/api';

/** A slider changes dozens of times a second; the room needn't hear about each. */
const SEND_EVERY_MS = 150;
/** How long to trust this screen's own slider over what the room last said. */
const SETTLE_MS = 1000;

/** The TV's volume, shared between the TV and the host's phone through the room. */
export const useVolume = (code: string, room: RoomView | null): [Volume, (volume: Volume) => void] => {
  const [draft, setDraft] = useState<Volume | null>(null);
  const timers = useRef<{ send?: number; settle?: number }>({});
  const unsent = useRef<Volume | null>(null);

  useEffect(() => () => {
    window.clearTimeout(timers.current.send);
    window.clearTimeout(timers.current.settle);
  }, []);

  const change = (volume: Volume) => {
    setDraft(volume);
    unsent.current = volume;
    timers.current.send ??= window.setTimeout(() => {
      timers.current.send = undefined;
      if (unsent.current) sendVolume(code, unsent.current).catch((error: Error) => toast.error(error.message));
    }, SEND_EVERY_MS);
    window.clearTimeout(timers.current.settle);
    timers.current.settle = window.setTimeout(() => setDraft(null), SETTLE_MS);
  };

  return [draft ?? room?.volume ?? DEFAULT_VOLUME, change];
};
