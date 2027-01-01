import { useId } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const EVERYTHING = 'everything';
const ITEM = 'h-10 rounded-full border px-3 text-sm data-[state=on]:bg-primary data-[state=on]:text-primary-foreground';

interface CategoryFieldProps<T extends string> {
  names: Record<T, string>;
  /** None means everything. */
  chosen: T[];
  onChange: (chosen: T[]) => void;
}

/** Tap a few to play with only those. */
const CategoryField = <T extends string>({ names, chosen, onChange }: CategoryFieldProps<T>) => {
  const id = useId();
  return (
    <div className="space-y-3 text-left">
      <div>
        <h2 id={id} className="text-lg font-semibold text-muted-foreground">Categories</h2>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">Include everything, or just the ones you tap.</p>
      </div>
      <ToggleGroup
        type="multiple"
        spacing={2}
        aria-labelledby={id}
        aria-describedby={`${id}-hint`}
        className="w-full flex-wrap"
        value={chosen.length > 0 ? chosen : [EVERYTHING]}
        onValueChange={values => {
          const isReset = chosen.length > 0 && values.includes(EVERYTHING);
          onChange(isReset ? [] : values.filter(value => value !== EVERYTHING) as T[]);
        }}
      >
        <ToggleGroupItem value={EVERYTHING} className={ITEM}>Everything</ToggleGroupItem>
        {(Object.entries(names) as [T, string][]).map(([value, name]) => (
          <ToggleGroupItem key={value} value={value} className={ITEM}>{name}</ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};

export default CategoryField;
