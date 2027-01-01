import { BookOpen, Settings, Tv } from 'lucide-react';
import { Screen } from '../types';
import { Button } from '@/components/ui/button';

interface HomeScreenProps {
  onNavigate: (screen: Screen) => void;
  onVibrate: () => void;
}

const HomeScreen = ({ onNavigate, onVibrate }: HomeScreenProps) => {
  const go = (screen: Screen) => () => {
    onVibrate();
    onNavigate(screen);
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col text-center">
      <div className="flex grow flex-col items-center justify-center">
        <h1
          className="animate-title text-7xl font-extrabold tracking-tighter sm:text-8xl"
          style={{ textShadow: '0 0 25px var(--glow)' }}
        >
          Imposter
        </h1>
        <p className="mt-2 text-xl text-muted-foreground">Somebody doesn't know the word.</p>
      </div>
      <div className="shrink-0 space-y-3 pb-4">
        <Button size="xl" className="h-18 flex-col gap-0" onClick={go(Screen.Party)}>
          Party Room
          <span className="text-sm font-normal">Everyone on their own phone</span>
        </Button>
        <Button size="xl" variant="secondary" className="h-18 flex-col gap-0" onClick={go(Screen.Setup)}>
          Pass the Phone
          <span className="text-sm font-normal">One phone, works offline</span>
        </Button>
        <div className="flex gap-3">
          <Button size="xl" variant="secondary" className="shrink px-3 text-base" onClick={go(Screen.WordPool)}>
            <BookOpen /> Word Pool
          </Button>
          <Button size="xl" variant="secondary" className="shrink px-3 text-base" onClick={go(Screen.Settings)}>
            <Settings /> Settings
          </Button>
        </div>
        <Button variant="link" size="lg" className="text-foreground" onClick={go(Screen.Display)}>
          <Tv /> Use this screen as the TV
        </Button>
      </div>
    </div>
  );
};

export default HomeScreen;
