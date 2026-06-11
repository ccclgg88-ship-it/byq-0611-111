import { Lock, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AchievementProgress } from '@/types/achievement';
import AchievementBadge from './AchievementBadge';
import AchievementProgressBar from './AchievementProgress';

interface AchievementCardProps {
  progress: AchievementProgress;
  compact?: boolean;
}

const tierLabels = {
  bronze: '铜阶',
  silver: '银阶',
  gold: '金阶',
};

const categoryLabels = {
  merit: '随喜',
  copying: '抄经',
  streak: '精进',
  special: '圆满',
};

export default function AchievementCard({ progress, compact = false }: AchievementCardProps) {
  const { achievement, unlocked, current, target, percent } = progress;

  if (compact) {
    return (
      <div
        className={cn(
          'flex items-center gap-3 p-3 rounded-xl border transition-all duration-300',
          unlocked
            ? 'bg-zen-ochre/5 border-zen-ochre/30'
            : 'bg-zen-cream border-zen-line/50 opacity-80'
        )}
      >
        <AchievementBadge
          icon={achievement.icon}
          tier={achievement.tier}
          unlocked={unlocked}
          size="sm"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-serif font-medium text-zen-ink truncate">{achievement.title}</span>
            {unlocked && <Check className="w-3.5 h-3.5 text-zen-pine flex-shrink-0" />}
          </div>
          {!unlocked && (
            <AchievementProgressBar
              current={current}
              target={target}
              percent={percent}
              unlocked={unlocked}
              size="sm"
              showLabel={false}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'p-4 rounded-xl border transition-all duration-300',
        unlocked
          ? 'bg-gradient-to-br from-zen-cream to-zen-ochre/5 border-zen-ochre/30 shadow-zen'
          : 'bg-zen-cream border-zen-line/50 hover:border-zen-ochre/20'
      )}
    >
      <div className="flex items-start gap-4">
        <div className="relative flex-shrink-0">
          <AchievementBadge
            icon={achievement.icon}
            tier={achievement.tier}
            unlocked={unlocked}
            size="md"
          />
          {!unlocked && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-zen-ink/80 flex items-center justify-center">
              <Lock className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-serif font-bold text-zen-ink">{achievement.title}</h4>
              <p className="text-sm text-zen-ink-light mt-0.5 leading-relaxed">
                {achievement.description}
              </p>
            </div>
            {unlocked && (
              <span className="flex-shrink-0 px-2 py-0.5 rounded-full text-xs bg-zen-pine/10 text-zen-pine font-medium">
                已解锁
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-zen-ink-light">
            <span className="px-2 py-0.5 rounded bg-zen-line/30">
              {categoryLabels[achievement.category]}
            </span>
            <span className="px-2 py-0.5 rounded bg-zen-line/30">
              {tierLabels[achievement.tier]}
            </span>
          </div>

          <AchievementProgressBar
            current={current}
            target={target}
            percent={percent}
            unlocked={unlocked}
          />
        </div>
      </div>
    </div>
  );
}
