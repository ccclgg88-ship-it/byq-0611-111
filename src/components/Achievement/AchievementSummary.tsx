import { Trophy, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { useAchievements, useAchievementStats } from '@/hooks/useAchievements';
import AchievementBadge from './AchievementBadge';

export default function AchievementSummary() {
  const { openAchievementPanel } = useAppStore();
  const { unlockedCount, totalCount, completionPercent } = useAchievements();
  const { recentUnlocked } = useAchievementStats();

  return (
    <button
      onClick={openAchievementPanel}
      className={cn(
        'w-full p-4 rounded-xl border border-zen-line/50 bg-zen-cream',
        'hover:border-zen-ochre/30 hover:bg-zen-ochre/5 transition-all duration-300',
        'text-left group focus:outline-none focus:ring-2 focus:ring-zen-ochre/50'
      )}
      aria-label="查看修行成就"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-zen-ochre" />
          <span className="text-sm font-medium text-zen-ink-light tracking-wide">修行成就</span>
        </div>
        <ChevronRight className="w-4 h-4 text-zen-ink-light group-hover:text-zen-ochre transition-colors" />
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="text-2xl font-serif font-bold text-zen-ink">
          {unlockedCount}
          <span className="text-base text-zen-ink-light font-normal"> / {totalCount}</span>
        </div>
        <div className="flex-1 h-2 rounded-full bg-zen-line/40 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-zen-ochre to-zen-pine"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
        <span className="text-sm font-medium text-zen-ochre">{completionPercent}%</span>
      </div>

      {recentUnlocked.length > 0 ? (
        <div className="flex items-center gap-2">
          <span className="text-xs text-zen-ink-light">最近解锁</span>
          <div className="flex -space-x-2">
            {recentUnlocked.map((p) => (
              <AchievementBadge
                key={p.achievement.id}
                icon={p.achievement.icon}
                tier={p.achievement.tier}
                unlocked
                size="sm"
                className="ring-2 ring-zen-cream"
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-zen-ink-light">随喜或抄经，开启你的第一份功德成就</p>
      )}
    </button>
  );
}
