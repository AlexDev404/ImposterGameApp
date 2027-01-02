import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from 'cn';
import type { RoomView } from '../../shared/protocol';
import { REASONS } from '../../lib/room';
import { climbers, scoreboard } from '../../lib/scoreboard';
import type { PlaySound } from '../../lib/sounds';
import { Badge } from '@/components/ui/badge';
import Avatar from './Avatar';

/** Time to read what everyone earned before it's added up. */
const READ_MS = 1000;
const COUNT_MS = 1400;
const PAUSE_MS = 350;
const SLIDE_MS = 750;
const MAX_STAGGER_MS = 220;
const SEMITONE = 2 ** (1 / 12);

interface RoundScoresProps {
  room: RoomView;
  /** Left out on phones, which stay quiet. */
  onSound?: PlaySound;
}

/**
 * Free-for-all: what everyone earned this round and their running total. It
 * starts with last round's board, counts the points up, and then slides
 * everyone who passed someone over to their new place.
 */
const RoundScores = ({ room, onSound }: RoundScoresProps) => {
  const board = scoreboard(room);
  const mostPoints = Math.max(0, ...board.after.map(row => row.entry.points));
  const [isStill] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [counted, setCounted] = useState(isStill ? mostPoints : 0);
  const [isSorted, setIsSorted] = useState(isStill);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const oldSpots = useRef(new Map<string, { x: number; y: number }>());
  // The board may be sent again while this runs, which mustn't start it over.
  const latest = useRef({ board, onSound });
  latest.current = { board, onSound };

  useEffect(() => {
    if (isSorted) return;
    const isCounting = counted < mostPoints;
    const stepMs = Math.min(280, COUNT_MS / mostPoints);
    const timer = window.setTimeout(() => {
      if (isCounting) {
        latest.current.onSound?.('join', SEMITONE ** (counted * 2));
        setCounted(counted + 1);
      } else {
        for (const [id, row] of rows.current) oldSpots.current.set(id, { x: row.offsetLeft, y: row.offsetTop });
        setIsSorted(true);
      }
    }, counted === 0 ? READ_MS : isCounting ? stepMs : PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [counted, isSorted, mostPoints]);

  useLayoutEffect(() => {
    if (!isSorted || oldSpots.current.size === 0) return;
    const { board } = latest.current;
    const order = climbers(board);
    const stagger = Math.min(MAX_STAGGER_MS, 1200 / order.length);
    const slideMs = SLIDE_MS + stagger * Math.max(0, order.length - 1);
    const animations: Animation[] = [];
    for (const [id, row] of rows.current) {
      const old = oldSpots.current.get(id);
      if (!old || (old.x === row.offsetLeft && old.y === row.offsetTop)) continue;
      const turn = order.indexOf(id);
      const isClimbing = turn >= 0;
      const from = `${old.x - row.offsetLeft}px ${old.y - row.offsetTop}px`;
      animations.push(row.animate(
        [{ translate: from }, { translate: '0px 0px' }],
        isClimbing
          ? { duration: SLIDE_MS, delay: turn * stagger, easing: 'cubic-bezier(0.3, 1.2, 0.4, 1)', fill: 'backwards' }
          : { duration: slideMs, easing: 'ease-in-out' },
      ));
      // Those on their way up pass over the others.
      if (isClimbing) {
        animations.push(row.animate(
          [{ scale: 1, zIndex: 10 + turn }, { scale: 1.06, zIndex: 10 + turn }, { scale: 1, zIndex: 10 + turn }],
          { duration: SLIDE_MS, delay: turn * stagger, easing: 'ease-in-out', fill: 'backwards' },
        ));
      }
    }
    const timers = order.map((_, turn) =>
      window.setTimeout(() => latest.current.onSound?.('reveal', SEMITONE ** (turn * 2)), turn * stagger + 80));
    const hasNewLeader = board.after[0] !== undefined && order.includes(board.after[0].player.id);
    if (hasNewLeader) timers.push(window.setTimeout(() => latest.current.onSound?.('success'), slideMs));
    return () => {
      timers.forEach(window.clearTimeout);
      animations.forEach(animation => animation.cancel());
    };
  }, [isSorted]);

  const shown = isSorted ? board.after : board.before;
  return (
    <ol
      className={cn('grid w-full grid-cols-1 gap-2', shown.length > 5 && 'lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-[repeat(var(--rows),auto)]')}
      style={{ '--rows': Math.ceil(shown.length / 2) } as CSSProperties}
    >
      {shown.map(({ player, entry, before }) => {
        const added = Math.min(counted, entry.points);
        const isAdding = added > 0 && added === counted;
        return (
          <li
            key={player.id}
            ref={row => {
              if (row) rows.current.set(player.id, row);
              else rows.current.delete(player.id);
            }}
            className={cn(
              'relative flex items-center gap-3 rounded-xl border-2 border-transparent bg-card px-3 py-2',
              shown.length > 8 && 'lg:py-0.5',
              player.id === room.you?.id && 'border-highlight',
            )}
          >
            <Avatar player={player} className="size-9" />
            <div className="min-w-0 grow text-left">
              <p className="truncate text-lg leading-tight font-bold">{player.name}</p>
              <p className="flex flex-wrap gap-1">
                {entry.reasons.map(({ reason, points }) => (
                  <Badge key={reason} variant="secondary">{REASONS[reason]} +{points}</Badge>
                ))}
                {entry.reasons.length === 0 && <span className="text-sm text-muted-foreground">No points this round</span>}
              </p>
            </div>
            {added < entry.points && (
              <span aria-hidden="true" className="text-xl font-bold text-muted-foreground tabular-nums">+{entry.points - added}</span>
            )}
            <span key={added} className={cn('text-3xl font-extrabold text-highlight tabular-nums', isAdding && !isStill && 'animate-bump')}>
              {before + added}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default RoundScores;
