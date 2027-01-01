import { useId } from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface SwitchFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const SwitchField = ({ label, checked, onChange }: SwitchFieldProps) => {
  const id = useId();
  return (
    <div className="flex items-center justify-between py-2">
      <Label htmlFor={id} className="text-lg font-normal">{label}</Label>
      <Switch id={id} size="lg" checked={checked} onCheckedChange={onChange} />
    </div>
  );
};

export default SwitchField;
