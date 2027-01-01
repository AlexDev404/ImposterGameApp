import { useState } from 'react';
import { GameState } from '../types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface RevealScreenProps {
  gameState: GameState;
  onGameEnd: () => void;
  onVibrate: () => void;
}

const RevealScreen = ({ gameState, onGameEnd, onVibrate }: RevealScreenProps) => {
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const isImposter = gameState.roles[currentPlayer] === 'Imposter';
  const isLastPlayer = currentPlayer === gameState.playerCount - 1;

  const handleReveal = () => {
    onVibrate();
    setIsRevealed(true);
  };

  const handleNext = () => {
    onVibrate();
    if (isLastPlayer) return onGameEnd();
    setCurrentPlayer(currentPlayer + 1);
    setIsRevealed(false);
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col text-center">
      <div className="flex grow flex-col justify-center">
        {isRevealed ? (
          <Card className="h-76 items-center justify-center gap-4 px-6">
            <p className="text-2xl text-muted-foreground">{isImposter ? 'Your role is...' : 'The word is...'}</p>
            {isImposter
              ? <p className="text-5xl font-extrabold text-imposter">IMPOSTER</p>
              : <p className="max-w-full text-5xl font-bold break-words text-highlight">{gameState.secretWord}</p>}
          </Card>
        ) : (
          <button type="button" onClick={handleReveal} className="transition-transform hover:scale-105 active:scale-100">
            <Card className="h-76 items-center justify-center gap-4">
              <p className="text-2xl text-muted-foreground">Player {currentPlayer + 1}</p>
              <p className="text-4xl font-bold">Tap to Reveal</p>
            </Card>
          </button>
        )}
      </div>
      <div className="h-18 shrink-0">
        {isRevealed && (
          <Button size="xl" onClick={handleNext}>{isLastPlayer ? 'Finish' : 'Next Player'}</Button>
        )}
      </div>
    </div>
  );
};

export default RevealScreen;
