import { useState } from 'react';
import { Screen } from '../types';
import type { Level } from '../shared/levels';
import LevelField from '../components/LevelField';
import ScreenHeader from '../components/ScreenHeader';
import SliderField from '../components/SliderField';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface SetupScreenProps {
  onStartGame: (playerCount: number, imposterCount: number) => void;
  onNavigate: (screen: Screen) => void;
  wordCount: number;
  levels: Level[];
  setLevels: (levels: Level[]) => void;
  onVibrate: () => void;
}

const SetupScreen = ({ onStartGame, onNavigate, wordCount, levels, setLevels, onVibrate }: SetupScreenProps) => {
  const [players, setPlayers] = useState(4);
  const [imposters, setImposters] = useState(1);

  const handlePlayerChange = (value: number) => {
    setPlayers(value);
    if (imposters >= value) setImposters(value - 1);
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col">
      <ScreenHeader onBack={() => { onVibrate(); onNavigate(Screen.Home); }} />
      <div className="flex grow flex-col justify-center text-center">
        <h1 className="mb-5 text-4xl font-bold">Game Setup</h1>
        <Card>
          <CardContent className="space-y-6">
            <SliderField label="Players" value={players} min={2} max={10} onChange={handlePlayerChange} />
            <SliderField
              label="Imposters"
              value={imposters}
              min={1}
              max={Math.max(1, players - 1)}
              onChange={setImposters}
            />
            <LevelField levels={levels} onChange={setLevels} />
            <p className="text-muted-foreground">
              <span className="font-bold text-highlight">{wordCount}</span> words to play with
            </p>
          </CardContent>
        </Card>
      </div>
      <Button
        size="xl"
        className="mb-4 shrink-0"
        disabled={wordCount === 0}
        onClick={() => { onVibrate(); onStartGame(players, imposters); }}
      >
        Start Game
      </Button>
    </div>
  );
};

export default SetupScreen;
