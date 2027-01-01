import { LEVELS, type Level } from '../shared/levels';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export const LEVEL_NAMES: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

interface LevelFieldProps {
  label?: string;
  levels: Level[];
  onChange: (levels: Level[]) => void;
}

/** How hard the words or questions are. Any mix works, as long as one level stays on. */
const LevelField = ({ label = 'Words', levels, onChange }: LevelFieldProps) => (
  <div className="space-y-3 text-left">
    <h2 id="levels-label" className="text-lg font-semibold text-muted-foreground">{label}</h2>
    <ToggleGroup
      type="multiple"
      variant="outline"
      aria-labelledby="levels-label"
      className="grid w-full grid-cols-3"
      value={levels}
      onValueChange={chosen => chosen.length > 0 && onChange(chosen as Level[])}
    >
      {LEVELS.map(level => (
        <ToggleGroupItem key={level} value={level} className="h-12 text-base data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
          {LEVEL_NAMES[level]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </div>
);

export default LevelField;
