import { useEffect, useRef } from 'react';
import type { RoomView } from '../shared/protocol';
import { effectFor } from '../lib/music';
import { loadAllSounds, playSound } from '../lib/sounds';

/** Pops when someone joins or votes, and plays a fanfare when things go well. */
export const useTvEffects = (room: RoomView | null, isOn: boolean): void => {
  useEffect(() => { if (isOn) loadAllSounds(); }, [isOn]);

  const previous = useRef<RoomView | null>(null);
  useEffect(() => {
    const effect = room && previous.current && effectFor(previous.current, room);
    previous.current = room;
    if (isOn && effect) void playSound(effect);
  }, [room, isOn]);
};
