/** Short sound effects, in public/sounds. */
const VOLUMES = { click: 0.5, join: 0.3, done: 0.2, reveal: 0.25, success: 0.25, victory: 0.35 };
export type Sound = keyof typeof VOLUMES;

/** What a volume slider means: halfway leaves a sound as it is, and all the way up is some 8 dB louder. */
export const gainFor = (percent: number): number => (percent / 50) ** 1.3;

let effectsGain = 1;
export const setEffectsVolume = (percent: number): void => { effectsGain = gainFor(percent); };

/** Plays a sound, higher than it was recorded if `rate` is above 1. */
export type PlaySound = (sound: Sound, rate?: number) => void;

/** A sound that is later than this is worse than none. */
const MAX_DELAY_MS = 400;

const files = new Map<Sound, Promise<ArrayBuffer>>();
const buffers = new Map<Sound, AudioBuffer>();
let context: AudioContext | null = null;

/** Fetches a sound ahead of time, so that it plays the moment it's needed. */
export const loadSound = (sound: Sound): Promise<ArrayBuffer> => {
  let file = files.get(sound);
  if (!file) {
    file = fetch(`/sounds/${sound}.mp3`).then(response => {
      if (!response.ok) throw new Error(`No sound for ${sound}`);
      return response.arrayBuffer();
    });
    file.catch(() => files.delete(sound)); // Try again next time
    files.set(sound, file);
  }
  return file;
};

export const loadAllSounds = (): void => {
  for (const sound of Object.keys(VOLUMES) as Sound[]) void loadSound(sound).catch(() => {});
};

export const playSound = async (sound: Sound, rate = 1): Promise<void> => {
  if (!window.AudioContext) return;
  const askedAt = performance.now();
  try {
    context ??= new AudioContext();
    // Until the page has been clicked, this waits for that click.
    if (context.state !== 'running') await context.resume();
    let buffer = buffers.get(sound);
    if (!buffer) {
      buffer = await context.decodeAudioData((await loadSound(sound)).slice(0));
      buffers.set(sound, buffer);
    }
    if (performance.now() - askedAt > MAX_DELAY_MS) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = VOLUMES[sound] * effectsGain;
    source.connect(gain).connect(context.destination);
    source.start();
  } catch {
    // Offline, or the browser won't allow it. Nothing depends on a sound.
  }
};
