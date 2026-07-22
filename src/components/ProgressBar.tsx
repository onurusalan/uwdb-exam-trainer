interface ProgressBarProps {
  value: number;
  colorClassName?: string;
  label?: string;
}

export default function ProgressBar({ value, colorClassName = 'bg-blue-600', label }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div>
      {label && (
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>{label}</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${colorClassName}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
