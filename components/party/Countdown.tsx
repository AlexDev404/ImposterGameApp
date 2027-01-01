import { useEffect, useMemo, useState } from 'react';
import { cn } from 'cn';
import type { RoomView } from '../../shared/protocol';

const HURRY_SECONDS = 10;

/** Seconds left to vote. The server decides when time is up; this only shows it. */
const Countdown = ({ room, className }: { room: RoomView; className?: string }) => {
  const [now, setNow] = useState(Date.now);
  // Every update says how much is left, so clocks that are off don't matter.
  const endsAt = useMemo(() => (room.voteMsLeft === null ? null : Date.now() + room.voteMsLeft), [room]);

  useEffect(() => {
    if (endsAt === null) return;
    setNow(Date.now());
    const ticker = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(ticker);
  }, [endsAt]);

  if (endsAt === null) return null;
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return (
    <p
      role="timer"
      aria-label={`${seconds} seconds left to vote`}
      className={cn('text-center font-extrabold tabular-nums', seconds <= HURRY_SECONDS ? 'text-imposter' : 'text-highlight', className)}
    >
      {seconds}
    </p>
  );
};

export default Countdown;
