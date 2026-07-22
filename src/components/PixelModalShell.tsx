import type { ReactNode } from 'react';

interface PixelModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
  closeLabel?: string;
}

export default function PixelModalShell({
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidth = 'max-w-2xl',
  closeLabel = 'Leave',
}: PixelModalShellProps) {
  return (
    <div className="pixel-mode fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center">
      <div className={`pixel-border border-amber-900 bg-amber-50 w-full ${maxWidth} max-h-[90vh] flex flex-col`}>
        <div className="bg-amber-800 text-amber-50 px-4 py-2 flex items-center justify-between gap-3 shrink-0">
          <span className="font-bold">{title}</span>
          <div className="flex items-center gap-3 shrink-0">
            {subtitle && <span className="text-xs opacity-80">{subtitle}</span>}
            <button onClick={onClose} className="pixel-btn border-amber-50 bg-amber-700 px-2 py-0.5 text-xs">
              {closeLabel}
            </button>
          </div>
        </div>
        <div className="p-4 text-amber-950 overflow-y-auto">{children}</div>
        {footer && <div className="border-t-4 border-amber-900 bg-amber-100 px-4 py-3 flex justify-end gap-2 shrink-0">{footer}</div>}
      </div>
    </div>
  );
}
