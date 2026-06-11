import type { UserPractice } from '@/types';
import type {
  AchievementDefinition,
  AchievementProgress,
  AchievementSyncResult,
  PracticeMetrics,
} from '@/types/achievement';
import { ACHIEVEMENTS } from '@/data/achievements';
import { computePracticeMetrics } from '@/utils/practiceMetrics';

export function getAchievementProgress(
  achievement: AchievementDefinition,
  metrics: PracticeMetrics,
  unlockedAt?: number
): AchievementProgress {
  const current = achievement.getCurrent(metrics);
  const unlocked = achievement.isUnlocked(metrics);
  const percent = achievement.target > 0
    ? Math.min(100, Math.round((current / achievement.target) * 100))
    : unlocked ? 100 : 0;

  return {
    achievement,
    current,
    target: achievement.target,
    unlocked,
    unlockedAt,
    percent,
  };
}

export function getAllAchievementProgress(
  practice: UserPractice,
  streakDays: number,
  todayStr?: string
): AchievementProgress[] {
  const metrics = computePracticeMetrics(practice, streakDays, todayStr);
  return ACHIEVEMENTS.map((a) =>
    getAchievementProgress(a, metrics, practice.unlockedAchievements[a.id])
  );
}

export function getUnlockedCount(practice: UserPractice, streakDays: number, todayStr?: string): number {
  return getAllAchievementProgress(practice, streakDays, todayStr).filter((p) => p.unlocked).length;
}

export function syncAchievements(
  practice: UserPractice,
  streakDays: number,
  todayStr?: string,
  now: number = Date.now()
): AchievementSyncResult {
  const metrics = computePracticeMetrics(practice, streakDays, todayStr);
  const newlyUnlocked: AchievementDefinition[] = [];
  const unlockedAchievements = { ...practice.unlockedAchievements };

  for (const achievement of ACHIEVEMENTS) {
    if (unlockedAchievements[achievement.id]) continue;
    if (achievement.isUnlocked(metrics)) {
      unlockedAchievements[achievement.id] = now;
      newlyUnlocked.push(achievement);
    }
  }

  return {
    practice: {
      ...practice,
      unlockedAchievements,
    },
    newlyUnlocked,
  };
}

export function retroactiveUnlockAll(
  practice: UserPractice,
  streakDays: number,
  todayStr?: string
): UserPractice {
  return syncAchievements(practice, streakDays, todayStr).practice;
}

export function filterAchievementsByCategory(
  progressList: AchievementProgress[],
  category: string
): AchievementProgress[] {
  if (category === 'all') return progressList;
  return progressList.filter((p) => p.achievement.category === category);
}

export function sortAchievementProgress(
  progressList: AchievementProgress[],
  sortBy: 'default' | 'progress' | 'tier' = 'default'
): AchievementProgress[] {
  const tierOrder = { gold: 0, silver: 1, bronze: 2 };

  return [...progressList].sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;

    if (sortBy === 'progress') {
      return b.percent - a.percent;
    }

    if (sortBy === 'tier') {
      const tierDiff = tierOrder[a.achievement.tier] - tierOrder[b.achievement.tier];
      if (tierDiff !== 0) return tierDiff;
    }

    return a.achievement.title.localeCompare(b.achievement.title, 'zh-CN');
  });
}
