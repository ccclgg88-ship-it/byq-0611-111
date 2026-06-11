import { cn } from '@/lib/utils';

interface AchievementProgressProps {
  current: number;
  target: number;
  percent: number;
  unlocked: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export default function AchievementProgress({
  current,
  target,
  percent,
  unlocked,
  showLabel = true,
  size = 'md',
}: AchievementProgressProps) {
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className={cn('text-zen-ink-light', size === 'sm' ? 'text-xs' : 'text-sm')}>
            {unlocked ? '已达成' : '进度'}
          </span>
          <span className={cn('font-medium text-zen-ink', size === 'sm' ? 'text-xs' : 'text-sm')}>
            {unlocked ? `${target}/${target}` : `${current}/${target}`}
          </span>
        </div>
      )}
      <div
        className={cn(
          'w-full rounded-full bg-zen-line/40 overflow-hidden',
          size === 'sm' ? 'h-1.5' : 'h-2'
        )}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500',
            unlocked
              ? 'bg-gradient-to-r from-zen-ochre to-zen-pine'
              : 'bg-gradient-to-r from-zen-ochre/70 to-zen-ochre'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
