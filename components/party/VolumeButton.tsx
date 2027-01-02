import { SlidersHorizontal } from 'lucide-react';
import type { Volume } from '../../shared/protocol';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import SliderField from '../SliderField';

interface VolumeButtonProps {
  volume: Volume;
  onChange: (volume: Volume) => void;
  size?: 'icon' | 'icon-lg';
  hint?: string;
}

/** How loud the TV is. On the TV itself and on the host's phone. */
const VolumeButton = ({ volume, onChange, size = 'icon', hint }: VolumeButtonProps) => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="ghost" size={size} aria-label="TV volume"><SlidersHorizontal className="size-5" /></Button>
    </PopoverTrigger>
    <PopoverContent align="end" collisionPadding={12} aria-label="TV volume" className="space-y-5">
      <SliderField label="Music on the TV" value={volume.music} min={0} max={100} step={5} onChange={music => onChange({ ...volume, music })} />
      <SliderField label="Sound effects" value={volume.effects} min={0} max={100} step={5} onChange={effects => onChange({ ...volume, effects })} />
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </PopoverContent>
  </Popover>
);

export default VolumeButton;
