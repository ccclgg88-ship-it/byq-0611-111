import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import {
  getAllAchievementProgress,
  getUnlockedCount,
  filterAchievementsByCategory,
  sortAchievementProgress,
} from '@/utils/achievementEngine';
import { ACHIEVEMENTS } from '@/data/achievements';
import type { AchievementProgress } from '@/types/achievement';

export function useAchievements(category: string = 'all') {
  const { userPractice, streakDays } = useAppStore();

  const allProgress = useMemo(
    () => getAllAchievementProgress(userPractice, streakDays),
    [userPractice, streakDays]
  );

  const filteredProgress = useMemo(
    () => sortAchievementProgress(filterAchievementsByCategory(allProgress, category)),
    [allProgress, category]
  );

  const unlockedCount = useMemo(
    () => getUnlockedCount(userPractice, streakDays),
    [userPractice, streakDays]
  );

  const totalCount = ACHIEVEMENTS.length;

  const completionPercent = totalCount > 0
    ? Math.round((unlockedCount / totalCount) * 100)
    : 0;

  return {
    allProgress,
    filteredProgress,
    unlockedCount,
    totalCount,
    completionPercent,
  };
}

export function useAchievementStats(): {
  unlocked: AchievementProgress[];
  locked: AchievementProgress[];
  recentUnlocked: AchievementProgress[];
} {
  const { allProgress } = useAchievements();

  return useMemo(() => {
    const unlocked = allProgress.filter((p) => p.unlocked);
    const locked = allProgress.filter((p) => !p.unlocked);
    const recentUnlocked = [...unlocked]
      .sort((a, b) => (b.unlockedAt ?? 0) - (a.unlockedAt ?? 0))
      .slice(0, 3);
    return { unlocked, locked, recentUnlocked };
  }, [allProgress]);
}
