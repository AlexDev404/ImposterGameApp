import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ScreenHeader = ({ title, onBack }: { title?: string; onBack: () => void }) => (
  <header className="flex shrink-0 items-center justify-between">
    <Button variant="ghost" size="icon-lg" className="-ml-2" aria-label="Back" onClick={onBack}>
      <ArrowLeft className="size-7" />
    </Button>
    {title && <h1 className="text-2xl font-bold">{title}</h1>}
    <div className="w-8" />
  </header>
);

export default ScreenHeader;
