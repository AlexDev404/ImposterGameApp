import { Slider } from '@/components/ui/slider';

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

const SliderField = ({ label, value, min, max, step = 1, onChange }: SliderFieldProps) => (
  <div className="w-full">
    <div className="mb-3 flex items-center justify-between">
      <span className="text-lg font-semibold text-muted-foreground">{label}</span>
      <span className="text-2xl font-bold text-highlight tabular-nums">{value}</span>
    </div>
    <Slider
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={[value]}
      disabled={min >= max}
      onValueChange={([next]) => onChange(next)}
    />
  </div>
);

export default SliderField;
