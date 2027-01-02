import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { PlaySound } from '../../lib/sounds';

const DURATION_MS = 2700;
/** When the screen is cut in two, as a part of the whole. */
const CUT = 0.6;
const LANDED = 0.86;
const TITLE_SCALE = 1.9;

const IN = 'cubic-bezier(0.2, 0.9, 0.3, 1)';
const OUT = 'cubic-bezier(0.6, 0, 0.3, 1)';

/**
 * Fills the TV with the big question, slices it open, and drops the title into
 * its place on the voting screen underneath. Expects an h1 in `children`.
 */
const VoteIntro = ({ title, onSound, children }: { title: string; onSound?: PlaySound; children: ReactNode }) => {
  const [isRunning, setIsRunning] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const scene = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const sound = useRef(onSound);
  sound.current = onSound;

  useLayoutEffect(() => {
    const heading = scene.current?.querySelector('h1');
    const parts = intro.current;
    if (!isRunning || !heading || !parts) return;
    const spot = heading.getBoundingClientRect();
    const find = (name: string) => parts.querySelector<HTMLElement>(`[data-part=${name}]`)!;
    const play = (name: string, keyframes: Keyframe[]) =>
      find(name).animate(keyframes, { duration: DURATION_MS, fill: 'both' });

    Object.assign(find('title').style, { left: `${spot.left}px`, top: `${spot.top}px`, width: `${spot.width}px` });
    const center = `0px ${window.innerHeight * 0.56 - (spot.top + spot.height / 2)}px`;
    const animations = [
      play('top', [
        { translate: '-100% 0', easing: IN }, { translate: '0 0', offset: 0.13 },
        { translate: '0 0', offset: CUT, easing: OUT }, { translate: '0 -100%', offset: LANDED }, { translate: '0 -100%' },
      ]),
      play('bottom', [
        { translate: '100% 0', easing: IN }, { translate: '0 0', offset: 0.13 },
        { translate: '0 0', offset: CUT, easing: OUT }, { translate: '0 100%', offset: LANDED }, { translate: '0 100%' },
      ]),
      play('mask', [
        { opacity: 0, scale: 0.3, offset: 0 }, { opacity: 0, scale: 0.3, offset: 0.1, easing: 'cubic-bezier(0.2, 1.6, 0.4, 1)' },
        { opacity: 1, scale: 1, offset: 0.26 }, { opacity: 1, scale: 1, offset: CUT - 0.04 }, { opacity: 0, scale: 1.3, offset: CUT + 0.06 }, { opacity: 0, scale: 1.3 },
      ]),
      play('cut', [
        { clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 100% 0 0)', opacity: 1, offset: CUT - 0.08, easing: 'ease-in' },
        { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: CUT }, { clipPath: 'inset(0 0 0 0)', opacity: 0, offset: CUT + 0.05 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 },
      ]),
      play('title', [
        { translate: center, scale: TITLE_SCALE * 1.5, opacity: 0, color: 'var(--primary-foreground)' },
        { translate: center, scale: TITLE_SCALE * 1.5, opacity: 0, color: 'var(--primary-foreground)', offset: 0.1, easing: IN },
        { translate: center, scale: TITLE_SCALE, opacity: 1, color: 'var(--primary-foreground)', offset: 0.22 },
        { translate: center, scale: TITLE_SCALE, opacity: 1, color: 'var(--primary-foreground)', offset: CUT, easing: OUT },
        { color: 'var(--foreground)', offset: CUT + 0.1 },
        { translate: '0px 0px', scale: 1, opacity: 1, color: 'var(--foreground)', offset: LANDED },
        { translate: '0px 0px', scale: 1, opacity: 1, color: 'var(--foreground)' },
      ]),
    ];
    // The rest of the scene waits until the title has passed over it.
    animations.push(scene.current!.animate(
      [{ opacity: 0 }, { opacity: 0, offset: LANDED - 0.08 }, { opacity: 1, offset: LANDED + 0.06 }, { opacity: 1 }],
      { duration: DURATION_MS, fill: 'both' },
    ));
    heading.style.visibility = 'hidden';
    animations[0].onfinish = () => setIsRunning(false);
    return () => {
      heading.style.visibility = '';
      animations.forEach(animation => animation.cancel());
    };
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    const timers = [
      window.setTimeout(() => sound.current?.('reveal', 0.6), DURATION_MS * 0.12),
      window.setTimeout(() => sound.current?.('reveal', 1.2), DURATION_MS * CUT),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [isRunning]);

  return (
    <>
      <div ref={scene} className="h-full">{children}</div>
      {isRunning && (
        <div ref={intro} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden text-primary-foreground">
          {/* The halves overlap by a hair, so that no gap shows before the cut. */}
          <div data-part="top" className="absolute inset-0 bg-primary [clip-path:polygon(0_0,100%_0,100%_38.2%,0_62.2%)]" />
          <div data-part="bottom" className="absolute inset-0 bg-primary [clip-path:polygon(0_62%,100%_38%,100%_100%,0_100%)]" />
          <svg data-part="mask" viewBox="0 0 64 48" className="absolute top-[14%] left-1/2 -ml-28 h-42 w-56" fill="currentColor">
            <path fillRule="evenodd" d="M4 15q28-7 56 0c1 11-4 16-12 16-8 0-10-6-16-6s-8 6-16 6C8 31 3 26 4 15ZM14 21a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0ZM38 21a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0Z" />
          </svg>
          <svg data-part="cut" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <path d="M0 62 100 38" vectorEffect="non-scaling-stroke" stroke="currentColor" strokeWidth={6} />
          </svg>
          <p data-part="title" className="absolute text-center text-5xl font-extrabold tracking-tight whitespace-nowrap">{title}</p>
        </div>
      )}
    </>
  );
};

export default VoteIntro;
