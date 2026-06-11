import { describe, it, expect } from 'vitest';
import {
  syncAchievements,
  getAllAchievementProgress,
  getUnlockedCount,
  filterAchievementsByCategory,
  sortAchievementProgress,
} from '@/utils/achievementEngine';
import { computePracticeMetrics } from '@/utils/practiceMetrics';
import { getDefaultUserPractice, addMerit, addCopyingComment } from '@/utils/storageSchema';
import type { Comment } from '@/types';

const mockComment = (overrides: Partial<Comment> = {}): Comment => ({
  id: 'comment-1',
  verseId: 'v1',
  date: '2024-06-10',
  content: '这是一条测试抄经心得内容，长度超过二十个字用于统计',
  createdAt: Date.now(),
  userAvatar: 'https://example.com/avatar.png',
  userName: '测试者',
  ...overrides,
});

describe('achievementEngine', () => {
  describe('syncAchievements', () => {
    it('首次随喜应解锁初发心成就', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      const { newlyUnlocked, practice: updated } = syncAchievements(practice, 1);

      expect(newlyUnlocked.map((a) => a.id)).toContain('first_merit');
      expect(updated.unlockedAchievements.first_merit).toBeDefined();
    });

    it('不应重复解锁已获得的成就', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      const first = syncAchievements(practice, 1);
      const second = syncAchievements(first.practice, 1);

      expect(second.newlyUnlocked).toHaveLength(0);
    });

    it('抄经后应解锁抄经入门与双修并进', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      practice = addCopyingComment(mockComment(), practice);
      const { newlyUnlocked } = syncAchievements(practice, 1);

      const ids = newlyUnlocked.map((a) => a.id);
      expect(ids).toContain('first_copying');
      expect(ids).toContain('dual_practice');
      expect(ids).toContain('perfect_day');
    });

    it('连续 7 天随喜应解锁精进七日', () => {
      let practice = getDefaultUserPractice();
      for (let i = 0; i < 7; i++) {
        const day = String(10 + i).padStart(2, '0');
        practice = addMerit(`2024-06-${day}`, 'v1', practice);
      }
      const { newlyUnlocked } = syncAchievements(practice, 7, '2024-06-16');

      expect(newlyUnlocked.map((a) => a.id)).toContain('streak_7');
    });
  });

  describe('getAllAchievementProgress', () => {
    it('应返回全部成就进度', () => {
      const practice = getDefaultUserPractice();
      const progress = getAllAchievementProgress(practice, 0);
      expect(progress.length).toBeGreaterThanOrEqual(18);
      expect(progress.every((p) => p.percent >= 0 && p.percent <= 100)).toBe(true);
    });

    it('已解锁成就进度应为 100%', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      const synced = syncAchievements(practice, 1).practice;
      const progress = getAllAchievementProgress(synced, 1);
      const firstMerit = progress.find((p) => p.achievement.id === 'first_merit');
      expect(firstMerit?.unlocked).toBe(true);
      expect(firstMerit?.percent).toBe(100);
    });
  });

  describe('getUnlockedCount', () => {
    it('默认应无解锁成就', () => {
      const practice = getDefaultUserPractice();
      expect(getUnlockedCount(practice, 0)).toBe(0);
    });
  });

  describe('filterAchievementsByCategory', () => {
    it('应按分类筛选随喜成就', () => {
      const practice = getDefaultUserPractice();
      const all = getAllAchievementProgress(practice, 0);
      const meritOnly = filterAchievementsByCategory(all, 'merit');
      expect(meritOnly.every((p) => p.achievement.category === 'merit')).toBe(true);
      expect(meritOnly.length).toBeGreaterThan(0);
    });

    it('全部分类应返回所有成就', () => {
      const practice = getDefaultUserPractice();
      const all = getAllAchievementProgress(practice, 0);
      const filtered = filterAchievementsByCategory(all, 'all');
      expect(filtered.length).toBe(all.length);
    });
  });

  describe('sortAchievementProgress', () => {
    it('已解锁成就应排在未解锁之前', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      const synced = syncAchievements(practice, 1).practice;
      const all = getAllAchievementProgress(synced, 1);
      const sorted = sortAchievementProgress(all);

      const firstUnlockedIndex = sorted.findIndex((p) => !p.unlocked);
      const lastUnlockedIndex = sorted.map((p) => p.unlocked).lastIndexOf(true);
      if (firstUnlockedIndex >= 0 && lastUnlockedIndex >= 0) {
        expect(lastUnlockedIndex).toBeLessThan(firstUnlockedIndex);
      }
    });
  });
});

describe('practiceMetrics', () => {
  it('应正确统计圆满日', () => {
    let practice = getDefaultUserPractice();
    practice = addMerit('2024-06-10', 'v1', practice);
    practice = addCopyingComment(mockComment({ date: '2024-06-10' }), practice);
    const metrics = computePracticeMetrics(practice, 1, '2024-06-10');
    expect(metrics.perfectDayCount).toBe(1);
    expect(metrics.hasMeritAndCopying).toBe(true);
  });

  it('应正确统计抄经总字数', () => {
    let practice = getDefaultUserPractice();
    practice = addCopyingComment(mockComment({ content: '一二三四五六七八九十'.repeat(3) }), practice);
    const metrics = computePracticeMetrics(practice, 0);
    expect(metrics.totalCopyingChars).toBe(30);
  });

  it('应正确统计本月随喜天数', () => {
    let practice = getDefaultUserPractice();
    practice = addMerit('2024-06-01', 'v1', practice);
    practice = addMerit('2024-06-15', 'v1', practice);
    practice = addMerit('2024-05-30', 'v1', practice);
    const metrics = computePracticeMetrics(practice, 1, '2024-06-20');
    expect(metrics.currentMonthMeritDays).toBe(2);
  });
});
