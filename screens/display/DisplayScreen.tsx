import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CODE_LENGTH } from '../../shared/rules';
import { checkSeat } from '../../lib/api';
import { useWakeLock } from '../../hooks/useWakeLock';
import CodeInput from '../../components/party/CodeInput';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import Stage from './Stage';

interface DisplayScreenProps {
  initialCode: string;
  onExit: () => void;
}

/**
 * Everything on the TV is sized in rem, so tying rem to the screen makes the
 * whole layout scale: a 62.5 × 35.2 rem canvas, whether it's 720p or 4K.
 */
const TV_ROOT_SIZE = 'min(1.6vw, 2.84vh)';

/** A shared screen. It only watches: it has no seat, no card, and no say in the game beyond how loud it is. */
const DisplayScreen = ({ initialCode, onExit }: DisplayScreenProps) => {
  const [code, setCode] = useState(initialCode);
  const [connectedTo, setConnectedTo] = useState(initialCode.length === CODE_LENGTH ? initialCode : '');
  const [error, setError] = useState('');
  useWakeLock();

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = TV_ROOT_SIZE;
    return () => { root.style.fontSize = ''; };
  }, []);

  const handleEnded = useCallback((message: string) => {
    setConnectedTo('');
    setCode('');
    setError(message);
    window.history.replaceState(null, '', '?tv');
  }, []);

  const handleConnect = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await checkSeat({ code, token: null });
      setConnectedTo(code);
      window.history.replaceState(null, '', `?tv=${code}`); // Survives a reload.
    } catch (reason) {
      setError((reason as Error).message);
    }
  };

  if (connectedTo) return <Stage code={connectedTo} onEnded={handleEnded} />;

  return (
    <form onSubmit={handleConnect} className="w-96 max-w-full space-y-5 text-center">
      <h1 className="text-4xl font-extrabold">Show the game here</h1>
      <p className="text-lg text-muted-foreground">
        Start a party room on a phone, then enter its code. This screen shows the turns, the votes and the verdicts.
      </p>
      <Label htmlFor="tv-code" className="sr-only">Room code</Label>
      <CodeInput id="tv-code" value={code} onChange={setCode} autoFocus />
      {error && <p role="alert" className="rounded-lg bg-destructive px-4 py-3 font-medium text-white">{error}</p>}
      <Button type="submit" size="xl" disabled={code.length !== CODE_LENGTH}>Connect</Button>
      <Button type="button" variant="link" className="text-foreground" onClick={onExit}>Not a TV? Go back</Button>
    </form>
  );
};

export default DisplayScreen;
