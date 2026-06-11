import { useState } from 'react';
import { Trophy, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAchievements } from '@/hooks/useAchievements';
import { ACHIEVEMENT_CATEGORIES } from '@/data/achievements';
import AchievementCard from './AchievementCard';

export default function AchievementList() {
  const [category, setCategory] = useState<string>('all');
  const { filteredProgress, unlockedCount, totalCount, completionPercent } = useAchievements(category);

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-gradient-to-br from-zen-ochre/10 to-zen-pine/5 border border-zen-ochre/20">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-full bg-zen-ochre/20 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-zen-ochre" />
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-zen-ink">
              {unlockedCount}
              <span className="text-lg text-zen-ink-light font-normal"> / {totalCount}</span>
            </div>
            <div className="text-sm text-zen-ink-light">已解锁成就</div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-xl font-serif font-bold text-zen-ochre">{completionPercent}%</div>
            <div className="text-xs text-zen-ink-light">完成度</div>
          </div>
        </div>
        <div className="h-2 rounded-full bg-zen-line/40 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-zen-ochre to-zen-pine transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-zen-ink-light" />
          <span className="text-sm text-zen-ink-light">分类筛选</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ACHIEVEMENT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                category === cat.id
                  ? 'bg-zen-ochre text-white shadow-sm'
                  : 'bg-zen-cream border border-zen-line/50 text-zen-ink-light hover:border-zen-ochre/30 hover:text-zen-ink'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filteredProgress.length === 0 ? (
          <div className="text-center py-8 text-zen-ink-light">
            暂无该分类成就
          </div>
        ) : (
          filteredProgress.map((progress) => (
            <AchievementCard key={progress.achievement.id} progress={progress} />
          ))
        )}
      </div>
    </div>
  );
}
