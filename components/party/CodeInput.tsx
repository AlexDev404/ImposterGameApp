import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { CODE_LENGTH } from '../../shared/rules';
import { Input } from '@/components/ui/input';

interface CodeInputProps extends Omit<ComponentProps<typeof Input>, 'onChange'> {
  onChange: (code: string) => void;
}

const CodeInput = ({ onChange, className, ...props }: CodeInputProps) => (
  <Input
    {...props}
    maxLength={CODE_LENGTH}
    autoComplete="off"
    autoCapitalize="characters"
    autoCorrect="off"
    spellCheck={false}
    onChange={event => onChange(event.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
    className={cn('h-16 text-center font-mono text-4xl font-bold tracking-[0.3em] uppercase md:text-4xl', className)}
  />
);

export default CodeInput;
