import type { UserPractice } from '@/types';
import type { PracticeMetrics } from '@/types/achievement';
import { getTodayString } from '@/utils/dateUtils';

function isPerfectDay(practice: UserPractice, dateStr: string): boolean {
  const detail = practice.dayDetails[dateStr];
  if (!detail) return false;
  return !!detail.meritVerseId && detail.copyingEntries.length > 0;
}

function countPerfectDays(practice: UserPractice): number {
  const dates = new Set([
    ...practice.meritDays,
    ...Object.keys(practice.dayDetails),
  ]);
  let count = 0;
  for (const date of dates) {
    if (isPerfectDay(practice, date)) count++;
  }
  return count;
}

function countCurrentMonthMeritDays(practice: UserPractice, todayStr: string): number {
  const [year, month] = todayStr.split('-');
  const prefix = `${year}-${month}`;
  return practice.meritDays.filter((d) => d.startsWith(prefix)).length;
}

function sumCopyingChars(practice: UserPractice): number {
  return practice.copyingHistory.reduce((sum, c) => sum + c.content.length, 0);
}

export function computePracticeMetrics(
  practice: UserPractice,
  streakDays: number,
  todayStr: string = getTodayString()
): PracticeMetrics {
  return {
    meritDaysCount: practice.meritDays.length,
    cumulativeMeritCount: practice.cumulativeMeritCount,
    copyingCount: practice.copyingCount,
    streakDays,
    totalCopyingChars: sumCopyingChars(practice),
    perfectDayCount: countPerfectDays(practice),
    currentMonthMeritDays: countCurrentMonthMeritDays(practice, todayStr),
    hasMeritAndCopying: practice.meritDays.length > 0 && practice.copyingCount > 0,
  };
}
