import { cn } from 'cn';

const AnimatedBackground = ({ animate }: { animate: boolean }) => (
  <div
    className={cn('fixed inset-0 -z-10 bg-size-[200%_200%]', animate && 'animate-backdrop')}
    style={{ backgroundImage: 'var(--backdrop)' }}
  />
);

export default AnimatedBackground;
