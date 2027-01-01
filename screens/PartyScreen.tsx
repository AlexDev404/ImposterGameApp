import { useState, type FormEvent } from 'react';
import { CODE_LENGTH, MAX_NAME_LENGTH } from '../shared/rules';
import { createRoom, joinRoom, type Seat } from '../lib/api';
import ScreenHeader from '../components/ScreenHeader';
import CodeInput from '../components/party/CodeInput';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PartyScreenProps {
  /** Filled in when someone scanned the QR code. */
  initialCode: string;
  onSeated: (seat: Seat) => void;
  onBack: () => void;
  onVibrate: () => void;
}

const NAME_KEY = 'imposter_player_name';

/** Start a room, or join one with its code. */
const PartyScreen = ({ initialCode, onSeated, onBack, onVibrate }: PartyScreenProps) => {
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const isInvited = initialCode !== '';
  const hasName = name.trim() !== '';

  const enter = async (getSeat: () => Promise<Seat>) => {
    onVibrate();
    setError('');
    setIsBusy(true);
    try {
      const seat = await getSeat();
      localStorage.setItem(NAME_KEY, name.trim());
      onSeated(seat);
    } catch (reason) {
      setError((reason as Error).message);
      setIsBusy(false);
    }
  };

  const handleJoin = (event: FormEvent) => {
    event.preventDefault();
    void enter(() => joinRoom(code, name));
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col overflow-y-auto">
      <ScreenHeader title="Party Room" onBack={onBack} />
      <form onSubmit={handleJoin} className="my-auto space-y-4 py-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-lg">Your name</Label>
          <Input
            id="name"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            autoFocus={!hasName}
            onChange={event => setName(event.target.value)}
            className="h-14 text-xl md:text-xl"
          />
        </div>
        <Card>
          <CardContent className="space-y-3">
            <Label htmlFor="code" className="text-lg">Room code</Label>
            <CodeInput id="code" value={code} onChange={setCode} />
            <Button type="submit" size="xl" disabled={isBusy || !hasName || code.length !== CODE_LENGTH}>
              Join room
            </Button>
          </CardContent>
        </Card>
        {error && <p role="alert" className="rounded-lg bg-destructive px-4 py-3 font-medium text-white">{error}</p>}
        {!isInvited && (
          <>
            <p className="text-center text-muted-foreground">or host your own</p>
            <Button
              type="button"
              size="xl"
              variant="secondary"
              disabled={isBusy || !hasName}
              onClick={() => void enter(() => createRoom(name))}
            >
              Start a new room
            </Button>
          </>
        )}
      </form>
    </div>
  );
};

export default PartyScreen;
