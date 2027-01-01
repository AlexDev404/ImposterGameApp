import type { ReactNode } from 'react';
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

const THEME_ORDER = [Theme.Light, Theme.Dark, Theme.Midnight, Theme.Forest, Theme.Sunset, Theme.Terminal, Theme.Bubblegum] as const;

/** A miniature of the theme: data-theme makes it use that theme's own colors. */
const Swatch = ({ slug }: { slug: string }) => (
  <span data-theme={slug} className="flex h-14 flex-col justify-end gap-1.5 bg-backdrop p-1.5">
    <span className="h-1.5 w-3/4 rounded-full bg-foreground" />
    <span className="h-3.5 rounded-sm bg-primary" />
  </span>
);

const ThemeOption = ({ theme, name, children }: { theme: Theme; name: string; children: ReactNode }) => (
  <ToggleGroupItem
    value={String(theme)}
    className="h-auto flex-col items-stretch gap-1.5 border-2 border-transparent p-1 text-xs tracking-tight data-[state=on]:border-highlight [&>span:first-child]:border"
  >
    {children}
    <span>{name}</span>
  </ToggleGroupItem>
);

const SettingsScreen = ({ settings, setSettings, onNavigate, onVibrate, onClearWords }: SettingsScreenProps) => {
  const change = (changes: Partial<Settings>) => {
    onVibrate();
    setSettings({ ...settings, ...changes });
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col">
      <ScreenHeader title="Settings" onBack={() => { onVibrate(); onNavigate(Screen.Home); }} />
      <div className="-mx-4 flex min-h-0 grow flex-col overflow-y-auto px-4 py-4">
        <div className="my-auto space-y-6">
        <Card>
          <CardContent>
            <h2 className="mb-3 text-lg">Theme</h2>
            <ToggleGroup
              type="single"
              spacing={1}
              aria-label="Theme"
              className="grid w-full grid-cols-4"
              value={String(settings.theme)}
              onValueChange={value => value && change({ theme: Number(value) as Theme })}
            >
              <ThemeOption theme={Theme.System} name="System">
                <span className="grid grid-cols-2 overflow-hidden rounded-md">
                  <Swatch slug={themes[Theme.Light].slug} />
                  <Swatch slug={themes[Theme.Dark].slug} />
                </span>
              </ThemeOption>
              {THEME_ORDER.map(theme => (
                <ThemeOption key={theme} theme={theme} name={themes[theme].name}>
                  <span className="overflow-hidden rounded-md"><Swatch slug={themes[theme].slug} /></span>
                </ThemeOption>
              ))}
            </ToggleGroup>
            <hr className="my-4" />
            <SwitchField
              label="Background Animation"
              checked={settings.backgroundAnimation}
              onChange={backgroundAnimation => change({ backgroundAnimation })}
            />
            <SwitchField
              label="Button Sounds"
              checked={settings.soundEffects}
              onChange={soundEffects => change({ soundEffects })}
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
        <p className="text-center text-sm text-muted-foreground">
          <a href="/licenses.txt" target="_blank" rel="noreferrer" className="underline underline-offset-4">Word, question and music credits</a>
        </p>
        </div>
      </div>
    </div>
  );
};

export default SettingsScreen;
