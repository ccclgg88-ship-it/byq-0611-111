import { cn } from '@/lib/utils';
import type { AchievementTier } from '@/types/achievement';

interface AchievementBadgeProps {
  icon: string;
  tier: AchievementTier;
  unlocked?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const tierStyles: Record<AchievementTier, string> = {
  bronze: 'from-amber-600/20 to-amber-800/10 border-amber-700/40',
  silver: 'from-slate-300/30 to-slate-400/10 border-slate-400/50',
  gold: 'from-yellow-500/25 to-amber-600/15 border-yellow-600/50',
};

const sizeStyles = {
  sm: 'w-10 h-10 text-lg',
  md: 'w-14 h-14 text-2xl',
  lg: 'w-20 h-20 text-4xl',
};

export default function AchievementBadge({
  icon,
  tier,
  unlocked = true,
  size = 'md',
  className,
}: AchievementBadgeProps) {
  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center border-2 bg-gradient-to-br shadow-zen',
        sizeStyles[size],
        unlocked ? tierStyles[tier] : 'from-zen-line/20 to-zen-line/10 border-zen-line/40 grayscale opacity-50',
        className
      )}
      aria-hidden
    >
      <span>{icon}</span>
    </div>
  );
}
