import { useEffect, useState } from 'react';
import { cn } from 'cn';
import type { PrivateView } from '../../shared/protocol';
import { Card } from '@/components/ui/card';

/** Turns itself face down again, because people put their phones on the table. */
const SHOWN_MS = 6_000;

interface RoleCardProps {
  you: PrivateView;
  onSeen?: () => void;
  className?: string;
}

const RoleCard = ({ you, onSeen, className }: RoleCardProps) => {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (!isShown) return;
    const timer = setTimeout(() => setIsShown(false), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [isShown]);

  const flip = () => {
    setIsShown(!isShown);
    if (!isShown) onSeen?.();
  };

  return (
    <button type="button" onClick={flip} className="w-full transition-transform active:scale-[0.98]">
      <Card className={cn('h-52 items-center justify-center gap-2 px-4', className)}>
        {!isShown && (
          <>
            <span className="text-3xl font-bold">Tap to see your card</span>
            <span className="text-muted-foreground">Make sure nobody's watching</span>
          </>
        )}
        {isShown && you.role === 'Imposter' && (
          <>
            <span className="text-4xl font-extrabold text-imposter">You're the imposter</span>
            <span className="text-muted-foreground">Blend in. Work out the word.</span>
          </>
        )}
        {isShown && you.role === 'Civilian' && (
          <>
            <span className="text-muted-foreground">The word is</span>
            <span className="max-w-full text-4xl font-extrabold break-words text-highlight">{you.word}</span>
          </>
        )}
      </Card>
    </button>
  );
};

export default RoleCard;
