import { X } from 'lucide-react';
import type { Command } from '../../shared/commands';
import type { GameMode, RoomConfig, RoomView } from '../../shared/protocol';
import { MAX_PLAYERS, MAX_ROUNDS, MIN_ROUNDS, maxImposters } from '../../shared/rules';
import type { Level } from '../../words';
import { useJoinOrigin } from '../../hooks/useJoinOrigin';
import { MODES, plural } from '../../lib/room';
import Avatar from '../../components/party/Avatar';
import QrCode from '../../components/party/QrCode';
import LevelField from '../../components/LevelField';
import SliderField from '../../components/SliderField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface LobbyProps {
  room: RoomView;
  send: (command: Command) => void;
  wordCount: number;
  levels: Level[];
  setLevels: (levels: Level[]) => void;
}

const Lobby = ({ room, send, wordCount, levels, setLevels }: LobbyProps) => {
  const { config, players, you } = room;
  const origin = useJoinOrigin();
  const isHost = you?.isHost ?? false;
  const configure = (changes: Partial<RoomConfig>) =>
    send({ type: 'configure', config: { ...config, ...changes } });

  return (
    <div className="space-y-4">
      <Card className="py-4">
        <CardContent className="flex items-center gap-4 px-4">
          <QrCode value={`${origin}/?room=${room.code}`} label="QR code to join this room" className="size-28 shrink-0" />
          <div className="min-w-0 text-sm text-muted-foreground">
            <p>Friends scan this, or open</p>
            <p className="font-semibold break-all text-foreground">{origin.replace(/^https?:\/\//, '')}</p>
            <p>and enter <span className="font-mono font-bold text-foreground">{room.code}</span>.</p>
            <p className="mt-2">
              {room.displays > 0
                ? <Badge variant="secondary">TV connected</Badge>
                : 'Got a TV? Open the same address on it and choose “Use this screen as the TV”.'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="py-4">
        <CardContent className="space-y-4 px-4">
          {isHost ? (
            <>
              <ToggleGroup
                type="single"
                variant="outline"
                aria-label="Game mode"
                className="grid w-full grid-cols-2"
                value={config.mode}
                onValueChange={mode => mode && configure({ mode: mode as GameMode })}
              >
                {(['classic', 'solo'] as const).map(mode => (
                  <ToggleGroupItem key={mode} value={mode} className="h-12 text-base data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                    {MODES[mode].name}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <p>{MODES[config.mode].summary}</p>
              <SliderField
                label="Imposters"
                value={Math.min(config.imposterCount, maxImposters(players.length))}
                min={1}
                max={maxImposters(players.length)}
                onChange={imposterCount => configure({ imposterCount })}
              />
              {config.mode === 'solo' && (
                <SliderField
                  label="Rounds"
                  value={config.rounds}
                  min={MIN_ROUNDS}
                  max={MAX_ROUNDS}
                  onChange={rounds => configure({ rounds })}
                />
              )}
              <LevelField levels={levels} onChange={setLevels} />
              <p className="text-sm text-muted-foreground">
                Words come from this phone's word pool ({plural(wordCount, 'word')}).
              </p>
            </>
          ) : (
            <div>
              <h2 className="text-xl font-bold">{MODES[config.mode].name}</h2>
              <p className="text-muted-foreground">{MODES[config.mode].summary}</p>
            </div>
          )}
          <details>
            <summary className="cursor-pointer font-semibold text-highlight">How it works</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {MODES[config.mode].rules.map(rule => <li key={rule}>{rule}</li>)}
            </ul>
          </details>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-2 font-semibold text-muted-foreground">Players ({players.length}/{MAX_PLAYERS})</h2>
        <ul className="space-y-2">
          {players.map(player => (
            <li key={player.id} className="flex min-h-13 items-center gap-3 rounded-xl bg-card px-3 py-1.5">
              <Avatar player={player} className="size-9" />
              <span className="min-w-0 grow truncate text-lg font-semibold">
                {player.name}{player.id === you?.id && ' (you)'}
              </span>
              {!player.connected && <Badge variant="outline">Offline</Badge>}
              {player.isHost && <Badge variant="secondary">Host</Badge>}
              {isHost && !player.isHost && (
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`Remove ${player.name}`}
                  onClick={() => send({ type: 'removePlayer', playerId: player.id })}
                >
                  <X className="size-5" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default Lobby;
