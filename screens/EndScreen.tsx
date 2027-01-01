import Confetti from '../components/Confetti';
import { Button } from '@/components/ui/button';

interface EndScreenProps {
  onPlayAgain: () => void;
  onGoHome: () => void;
  onVibrate: () => void;
}

const EndScreen = ({ onPlayAgain, onGoHome, onVibrate }: EndScreenProps) => (
  <>
    <Confetti />
    <div className="mx-auto flex h-full w-full max-w-sm flex-col text-center">
      <div className="flex grow flex-col justify-center">
        <h1 className="mb-4 text-5xl font-bold">Game Over!</h1>
        <p className="text-xl text-muted-foreground">Everyone has seen their word.</p>
        <p className="mt-2 text-xl text-muted-foreground">Time to find the imposter!</p>
      </div>
      <div className="shrink-0 space-y-4 pb-4">
        <Button size="xl" onClick={() => { onVibrate(); onPlayAgain(); }}>Play Again</Button>
        <Button size="xl" variant="secondary" onClick={() => { onVibrate(); onGoHome(); }}>Home</Button>
      </div>
    </div>
  </>
);

export default EndScreen;
