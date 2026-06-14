import { cn } from '@/lib/utils';
import { formatPercent } from '@/utils/format';

export function ProgressBar({
  value,
  showLabel = true,
  height = 'h-2',
  color = 'cyan',
  animate = true,
}: {
  value: number;
  showLabel?: boolean;
  height?: 'h-1' | 'h-1.5' | 'h-2' | 'h-3' | 'h-4';
  color?: 'cyan' | 'green' | 'red' | 'purple' | 'orange';
  animate?: boolean;
}) {
  const colorMap = {
    cyan: 'from-tech-cyan-600 to-tech-cyan-400',
    green: 'from-emerald-600 to-success-green',
    red: 'from-alert-red to-alert-orange',
    purple: 'from-data-violet to-data-purple',
    orange: 'from-orange-600 to-alert-orange',
  };
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs mb-1 text-deep-space-200">
          <span>进度</span>
          <span className="font-mono text-tech-cyan-400">{formatPercent(clamped)}</span>
        </div>
      )}
      <div className={cn('w-full rounded-full bg-deep-space-900/80 overflow-hidden', height)}>
        <div
          className={cn(
            'h-full rounded-full bg-gradient-to-r transition-all duration-500 ease-out',
            colorMap[color],
            animate && 'progress-bar-shine'
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
