import { useEffect, useRef, useState } from 'react';
import type { Track } from '../lib/music';
import { MusicPlayer } from '../lib/musicPlayer';

/** Plays `track` on a loop, or nothing for null. True while the browser still waits for a click before it makes a sound. */
export const useMusic = (track: Track | null, volume: number): boolean => {
  const player = useRef<MusicPlayer | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    if (!window.AudioContext) return; // Some older TV browsers
    const music = new MusicPlayer();
    player.current = music;
    const update = () => setIsBlocked(music.isBlocked);
    const unblock = () => music.unblock();
    music.onStateChange(update);
    // A page that was opened with a click may start right away. That takes a moment, so don't ask for one too soon.
    const timer = window.setTimeout(update, 500);
    // After the click has reached what was clicked: the sound button needs to see the state it was clicked in.
    window.addEventListener('click', unblock);
    window.addEventListener('keyup', unblock);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('click', unblock);
      window.removeEventListener('keyup', unblock);
      music.close();
      player.current = null;
    };
  }, []);

  useEffect(() => { player.current?.setVolume(volume); }, [volume]);
  useEffect(() => { void player.current?.play(track); }, [track]);

  return isBlocked;
};
