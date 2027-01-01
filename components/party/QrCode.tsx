import { useMemo } from 'react';
import { cn } from 'cn';
import qrcode from 'qrcode-generator';

const QUIET_ZONE = 2;

const QrCode = ({ value, label, className }: { value: string; label: string; className?: string }) => {
  const { path, size } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let path = '';
    for (let row = 0; row < count; row++) {
      for (let column = 0; column < count; column++) {
        if (qr.isDark(row, column)) path += `M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
      }
    }
    return { path, size: count + QUIET_ZONE * 2 };
  }, [value]);

  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className={cn('rounded-lg bg-white', className)}>
      <path d={path} fill="#000" />
    </svg>
  );
};

export default QrCode;
