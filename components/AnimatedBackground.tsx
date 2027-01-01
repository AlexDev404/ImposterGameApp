import { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import { getBeat, onBeatChange } from '../lib/beat';

const TILE = 96;
const DRIFT_MS = 24_000;
const BEATS_PER_TILE = 24;
/** A push on the beat that eases off until the next one. */
const PUSH = 'cubic-bezier(0.2, 0.7, 0.6, 0.9)';

const shift = (distance: number) => `translate(${-distance}px, ${-distance}px)`;

/** The theme's background with a faint pattern of masks. If animated, it drifts slowly, or a bit faster and to the beat while music plays. */
const AnimatedBackground = ({ animate }: { animate: boolean }) => {
  const id = useId();
  const pattern = useRef<SVGSVGElement>(null);
  const beat = useSyncExternalStore(onBeatChange, getBeat);

  useEffect(() => {
    const element = pattern.current;
    if (!element || !animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Carry on from where the last animation left it, so that a new song doesn't make it jump.
    const from = Number(element.dataset.offset ?? 0);
    const steps = beat ? BEATS_PER_TILE : 1;
    const animation = element.animate(
      Array.from({ length: steps + 1 }, (_, step) => ({ transform: shift(from + (TILE * step) / steps), easing: beat ? PUSH : 'linear' })),
      // Filled, because the first beat can be a few milliseconds away.
      { duration: beat ? beat.msPerBeat * steps : DRIFT_MS, iterations: Infinity, fill: 'both' },
    );
    if (beat) animation.startTime = beat.startedAt;
    return () => {
      element.dataset.offset = String(-new DOMMatrix(getComputedStyle(element).transform).e % TILE);
      animation.cancel();
    };
  }, [animate, beat]);

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-backdrop text-foreground">
      {/* Two tiles (192px) larger than the screen: it starts up to one tile in and moves by another, and never shows an edge. */}
      <svg ref={pattern} className="absolute top-0 left-0 h-[calc(100%+192px)] w-[calc(100%+192px)] opacity-[0.045]">
        <defs>
          <path id={`${id}-mask`} d="M4 25q28-7 56 0c1 11-4 16-12 16-8 0-10-6-16-6s-8 6-16 6C8 41 3 36 4 25ZM14 31a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0ZM38 31a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0Z" fillRule="evenodd" />
          <pattern id={`${id}-tile`} width="96" height="96" patternUnits="userSpaceOnUse" fill="currentColor">
            <use href={`#${id}-mask`} transform="translate(6 2) scale(0.6)" />
            <use href={`#${id}-mask`} transform="translate(54 50) scale(0.6)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-tile)`} />
      </svg>
    </div>
  );
};

export default AnimatedBackground;
