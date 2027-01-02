import LOOPS from '../data/music.json';
import { setBeat } from './beat';
import { gainFor } from './sounds';
import type { Track } from './music';

const FADE_SECONDS = 0.8;
/** Every file starts with a bit of its own ending and ends with a bit of its start, so that it loops without a gap. */
const LEAD_SECONDS = 0.25;

/** Plays one looping track at a time, fading from one to the next. */
export class MusicPlayer {
  private context = new AudioContext();
  private output = new GainNode(this.context);
  private files = new Map<Track, Promise<ArrayBuffer>>();
  private playing: { track: Track; source: AudioBufferSourceNode; gain: GainNode; startedAt: number } | null = null;
  private wanted: Track | null = null;

  constructor() {
    this.output.connect(this.context.destination);
  }

  setVolume(percent: number): void {
    this.output.gain.setTargetAtTime(gainFor(percent), this.context.currentTime, 0.03); // Gradually, or it crackles.
  }

  /** Browsers stay silent until someone has clicked or pressed a key on the page. */
  get isBlocked(): boolean {
    return this.context.state !== 'running';
  }

  onStateChange(listener: () => void): void {
    this.context.onstatechange = () => {
      this.shareBeat();
      listener();
    };
  }

  unblock(): void {
    if (this.isBlocked && this.context.state !== 'closed') void this.context.resume().catch(() => {});
  }

  async play(track: Track | null): Promise<void> {
    if (track === this.wanted) return;
    this.wanted = track;
    if (!track) return this.fadeOut();
    try {
      const file = await this.load(track);
      // Decoding empties the buffer it's given, and the file may be needed again.
      const buffer = await this.context.decodeAudioData(file.slice(0));
      if (this.wanted === track) this.start(track, buffer);
    } catch {
      this.files.delete(track); // Offline, say. The game goes on without music, and the next phase tries again.
      if (this.wanted === track) {
        this.wanted = null;
        this.fadeOut();
      }
    }
  }

  close(): void {
    this.wanted = null;
    setBeat(null);
    this.context.onstatechange = null;
    void this.context.close();
  }

  private load(track: Track): Promise<ArrayBuffer> {
    let file = this.files.get(track);
    if (!file) {
      // Naming the song keeps the browser from playing an old one that it saved under the same address.
      const { song, artist } = LOOPS[track];
      file = fetch(`/music/${track}.mp3?${encodeURIComponent(`${song} by ${artist}`)}`).then(response => {
        if (!response.ok) throw new Error(`No music for ${track}`);
        return response.arrayBuffer();
      });
      this.files.set(track, file);
    }
    return file;
  }

  private start(track: Track, buffer: AudioBuffer): void {
    this.fadeOut();
    const { currentTime } = this.context;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = LEAD_SECONDS;
    source.loopEnd = LEAD_SECONDS + LOOPS[track].seconds;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, currentTime);
    gain.gain.linearRampToValueAtTime(LOOPS[track].volume, currentTime + FADE_SECONDS / 2);
    source.connect(gain).connect(this.output);
    source.start(0, LEAD_SECONDS);
    this.playing = { track, source, gain, startedAt: currentTime };
    this.shareBeat();
  }

  /** Every loop starts on a beat. */
  private shareBeat(): void {
    if (!this.playing || this.isBlocked) return setBeat(null);
    const { track, startedAt } = this.playing;
    const heardSeconds = this.context.currentTime - startedAt - (this.context.outputLatency || 0);
    setBeat({
      startedAt: performance.now() - heardSeconds * 1000,
      msPerBeat: (LOOPS[track].seconds / LOOPS[track].beats) * 1000,
    });
  }

  private fadeOut(): void {
    if (!this.playing) return;
    const { source, gain } = this.playing;
    const { currentTime } = this.context;
    gain.gain.cancelScheduledValues(currentTime);
    gain.gain.setTargetAtTime(0, currentTime, FADE_SECONDS / 4);
    source.stop(currentTime + FADE_SECONDS * 1.5);
    this.playing = null;
    setBeat(null);
  }
}
