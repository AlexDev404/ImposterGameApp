import { Screen, Settings, Theme } from '../types';
import { themes } from '../themes';
import ConfirmButton from '../components/ConfirmButton';
import ScreenHeader from '../components/ScreenHeader';
import SwitchField from '../components/SwitchField';
import { Card, CardContent } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface SettingsScreenProps {
  settings: Settings;
  setSettings: (settings: Settings) => void;
  onNavigate: (screen: Screen) => void;
  onVibrate: () => void;
  onClearWords: () => void;
}

const THEME_ORDER = [Theme.Codex, Theme.Classic, Theme.Forest, Theme.Daylight];

const SettingsScreen = ({ settings, setSettings, onNavigate, onVibrate, onClearWords }: SettingsScreenProps) => {
  const change = (changes: Partial<Settings>) => {
    onVibrate();
    setSettings({ ...settings, ...changes });
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col">
      <ScreenHeader title="Settings" onBack={() => { onVibrate(); onNavigate(Screen.Home); }} />
      <div className="flex grow flex-col justify-center gap-8">
        <Card>
          <CardContent>
            <h2 className="mb-3 text-lg">Color Theme</h2>
            <ToggleGroup
              type="single"
              spacing={3}
              aria-label="Color theme"
              className="grid w-full grid-cols-2"
              value={String(settings.theme)}
              onValueChange={value => value && change({ theme: Number(value) as Theme })}
            >
              {THEME_ORDER.map(theme => (
                <ToggleGroupItem
                  key={theme}
                  value={String(theme)}
                  className="h-auto flex-col border-2 border-transparent p-2 data-[state=on]:border-highlight"
                >
                  {/* data-theme on the swatch makes it show that theme's own colors. */}
                  <span
                    data-theme={themes[theme].slug}
                    className="h-16 w-full rounded-md"
                    style={{ backgroundImage: 'var(--backdrop)' }}
                  />
                  {themes[theme].name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <hr className="my-4" />
            <SwitchField
              label="Background Animation"
              checked={settings.backgroundAnimation}
              onChange={backgroundAnimation => change({ backgroundAnimation })}
            />
            <SwitchField
              label="Haptic Feedback"
              checked={settings.hapticFeedback}
              onChange={hapticFeedback => change({ hapticFeedback })}
            />
          </CardContent>
        </Card>
        <ConfirmButton
          variant="destructive"
          size="xl"
          title="Clear your word pool?"
          description="This deletes every word and can't be undone."
          confirmLabel="Clear words"
          onConfirm={() => { onVibrate(); onClearWords(); }}
        >
          Clear Word Pool
        </ConfirmButton>
      </div>
    </div>
  );
};

export default SettingsScreen;
