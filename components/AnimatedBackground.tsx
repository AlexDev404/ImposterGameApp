import { useId } from 'react';
import { cn } from 'cn';

/** The theme's background with a faint pattern of masks, which drifts slowly if animated. */
const AnimatedBackground = ({ animate }: { animate: boolean }) => {
  const id = useId();
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-backdrop text-foreground">
      {/* One tile (96px) larger than the screen, so that drifting never shows an edge. */}
      <svg className={cn('absolute top-0 left-0 h-[calc(100%+96px)] w-[calc(100%+96px)] opacity-[0.045]', animate && 'animate-drift')}>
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
