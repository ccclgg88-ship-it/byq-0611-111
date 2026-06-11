export type AchievementCategory = 'merit' | 'copying' | 'streak' | 'special';

export type AchievementTier = 'bronze' | 'silver' | 'gold';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  icon: string;
  target: number;
  getCurrent: (metrics: PracticeMetrics) => number;
  isUnlocked: (metrics: PracticeMetrics) => boolean;
}

export interface PracticeMetrics {
  meritDaysCount: number;
  cumulativeMeritCount: number;
  copyingCount: number;
  streakDays: number;
  totalCopyingChars: number;
  perfectDayCount: number;
  currentMonthMeritDays: number;
  hasMeritAndCopying: boolean;
}

export interface AchievementProgress {
  achievement: AchievementDefinition;
  current: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: number;
  percent: number;
}

export interface AchievementSyncResult {
  practice: import('@/types').UserPractice;
  newlyUnlocked: AchievementDefinition[];
}
