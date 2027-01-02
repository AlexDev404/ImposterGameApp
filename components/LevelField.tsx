import { useId } from 'react';
import { Square, SquareCheck } from 'lucide-react';
import { LEVELS, LEVEL_NAMES, type Level } from '../shared/levels';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface LevelFieldProps {
  label: string;
  levels: Level[];
  onChange: (levels: Level[]) => void;
}

/** How hard the words or questions are. Any mix works, as long as one level stays on, so these look like checkboxes and not like a choice of one. */
const LevelField = ({ label, levels, onChange }: LevelFieldProps) => {
  const id = useId();
  return (
    <div className="space-y-3 text-left">
      <div>
        <h2 id={id} className="text-lg font-semibold text-muted-foreground">{label}</h2>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">Check every level you want in the game.</p>
      </div>
      <ToggleGroup
        type="multiple"
        variant="outline"
        spacing={2}
        aria-labelledby={id}
        aria-describedby={`${id}-hint`}
        className="grid w-full grid-cols-3"
        value={levels}
        onValueChange={chosen => chosen.length > 0 && onChange(chosen as Level[])}
      >
        {LEVELS.map(level => (
          <ToggleGroupItem key={level} value={level} className="h-12 gap-1.5 px-1 text-sm min-[380px]:gap-2 min-[380px]:text-base data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
            {levels.includes(level) ? <SquareCheck className="size-4 min-[380px]:size-5" /> : <Square className="size-4 min-[380px]:size-5" />}
            {LEVEL_NAMES[level]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};

export default LevelField;
