import { cn } from 'cn';
import type { PlayerView, Role } from '../../shared/protocol';

/** One per seat. Kept apart in lightness as well as hue; names are always shown alongside. */
const COLORS = [
  '#f87171', '#38bdf8', '#facc15', '#4ade80', '#c084fc', '#fb923c',
  '#f9a8d4', '#2dd4bf', '#94a3b8', '#818cf8', '#a3e635', '#c08457',
];

interface AvatarProps {
  player: Pick<PlayerView, 'color' | 'alive' | 'playing'>;
  className?: string;
  /** Takes the mask off to show who was underneath. */
  unmask?: Role;
}

/** Everyone wears a mask until a verdict takes it off. */
const Avatar = ({ player, className, unmask }: AvatarProps) => {
  const isOut = player.playing && !player.alive && !unmask;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('size-10 shrink-0 overflow-visible', isOut && 'opacity-45 grayscale', className)}>
      <path d="M6 58V30C6 14 17 5 32 5s26 9 26 25v28q-6.5 5-13 0t-13 0-13 0-13 0Z" fill={COLORS[player.color % COLORS.length]} />
      {unmask === 'Imposter' && (
        <g stroke="#111827" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="m16 22 11 5M48 22l-11 5" />
          <path d="M20 43q12 9 24-2" />
          <path d="M23 32h.01M41 32h.01" strokeWidth="6" stroke="#b91c1c" />
        </g>
      )}
      {unmask === 'Civilian' && (
        <g stroke="#111827" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M23 29h.01M41 29h.01" strokeWidth="6.5" />
          <path d="M28 44q4-4 8 0" />
        </g>
      )}
      <g className={unmask && 'origin-center animate-unmask'}>
        <path d="M4 25q28-7 56 0c1 11-4 16-12 16-8 0-10-6-16-6s-8 6-16 6C8 41 3 36 4 25Z" fill="#111827" />
        <ellipse cx="20" cy="31" rx="6" ry="4.5" fill="#fff" />
        <ellipse cx="44" cy="31" rx="6" ry="4.5" fill="#fff" />
        <circle cx="21.5" cy="31" r="2.5" fill="#111827" />
        <circle cx="45.5" cy="31" r="2.5" fill="#111827" />
      </g>
    </svg>
  );
};

export default Avatar;
