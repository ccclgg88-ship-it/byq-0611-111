import { describe, it, expect, beforeEach } from 'vitest';
import {
  migrateSchema,
  getDefaultUserPractice,
  computeStreakDays,
  addMerit,
  addCopyingComment,
  hasCopiedOnDate,
  getDayDetail,
  CURRENT_SCHEMA_VERSION,
} from '@/utils/storageSchema';
import type { UserPractice, Comment } from '@/types';

const mockComment: Comment = {
  id: 'test-comment-1',
  verseId: 'v1',
  date: '2024-06-10',
  content: '这是一条测试抄经心得内容，长度超过二十个字',
  createdAt: Date.now(),
  userAvatar: 'https://example.com/avatar.png',
  userName: '测试者',
};

describe('storageSchema v3', () => {
  describe('migrateSchema', () => {
    it('应将 v0 数据迁移到 v3', () => {
      const v0Data = {
        meritDays: ['2024-06-10', '2024-06-11'],
        copyingCount: 1,
        meritHistory: { '2024-06-10': 'v1', '2024-06-11': 'v2' },
        copyingHistory: [mockComment],
      };
      const result = migrateSchema(v0Data);
      expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(result.meritDays).toEqual(['2024-06-10', '2024-06-11']);
      expect(result.dayDetails).toBeDefined();
      expect(result.dayDetails['2024-06-10'].meritVerseId).toBe('v1');
      expect(result.dayDetails['2024-06-11'].meritVerseId).toBe('v2');
      expect(result.cumulativeMeritCount).toBe(2);
      expect(result.unlockedAchievements).toBeDefined();
    });

    it('应将 v1 数据迁移到 v3', () => {
      const v1Data = {
        schemaVersion: 1,
        meritDays: ['2024-06-10'],
        copyingCount: 0,
        meritHistory: { '2024-06-10': 'v1' },
        copyingHistory: [],
      };
      const result = migrateSchema(v1Data);
      expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(result.dayDetails).toBeDefined();
      expect(result.dayDetails['2024-06-10'].meritVerseId).toBe('v1');
      expect(result.dayDetails['2024-06-10'].copyingEntries).toEqual([]);
      expect(result.cumulativeMeritCount).toBe(1);
      expect(result.unlockedAchievements).toBeDefined();
    });

    it('应将 v2 数据迁移到 v3 并追溯解锁成就', () => {
      const v2Data = {
        schemaVersion: 2,
        meritDays: ['2024-06-10'],
        copyingCount: 0,
        meritHistory: { '2024-06-10': 'v1' },
        copyingHistory: [],
        dayDetails: { '2024-06-10': { meritVerseId: 'v1', copyingEntries: [] } },
        cumulativeMeritCount: 1,
      };
      const result = migrateSchema(v2Data);
      expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(result.unlockedAchievements.first_merit).toBeDefined();
    });

    it('v3 数据应直接返回', () => {
      const v3Data = getDefaultUserPractice();
      const result = migrateSchema(v3Data);
      expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    });

    it('无效数据应返回默认值', () => {
      const result = migrateSchema(null);
      expect(result).toEqual(getDefaultUserPractice());
    });

    it('v1 迁移时应将抄经记录归入 dayDetails', () => {
      const v1Data = {
        schemaVersion: 1,
        meritDays: ['2024-06-10'],
        copyingCount: 1,
        meritHistory: { '2024-06-10': 'v1' },
        copyingHistory: [mockComment],
      };
      const result = migrateSchema(v1Data);
      expect(result.dayDetails['2024-06-10'].copyingEntries).toHaveLength(1);
      expect(result.dayDetails['2024-06-10'].copyingEntries[0].id).toBe('test-comment-1');
    });
  });

  describe('computeStreakDays', () => {
    it('无随喜记录时应返回0', () => {
      const practice = getDefaultUserPractice();
      expect(computeStreakDays(practice, '2024-06-11')).toBe(0);
    });

    it('今天已随喜且昨天也已随喜时应计算连续天数', () => {
      const practice: UserPractice = {
        ...getDefaultUserPractice(),
        meritDays: ['2024-06-09', '2024-06-10', '2024-06-11'],
      };
      expect(computeStreakDays(practice, '2024-06-11')).toBe(3);
    });

    it('今天未随喜但昨天已随喜时应从昨天开始计算', () => {
      const practice: UserPractice = {
        ...getDefaultUserPractice(),
        meritDays: ['2024-06-09', '2024-06-10'],
      };
      expect(computeStreakDays(practice, '2024-06-11')).toBe(2);
    });

    it('中间断开时应只计算最近连续天数', () => {
      const practice: UserPractice = {
        ...getDefaultUserPractice(),
        meritDays: ['2024-06-07', '2024-06-08', '2024-06-10', '2024-06-11'],
      };
      expect(computeStreakDays(practice, '2024-06-11')).toBe(2);
    });
  });

  describe('addMerit v2', () => {
    it('添加随喜时应更新 dayDetails 和 cumulativeMeritCount', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-11', 'v1', practice);
      expect(practice.dayDetails['2024-06-11']).toBeDefined();
      expect(practice.dayDetails['2024-06-11'].meritVerseId).toBe('v1');
      expect(practice.cumulativeMeritCount).toBe(1);
    });

    it('重复随喜同一天不应增加计数', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-11', 'v1', practice);
      practice = addMerit('2024-06-11', 'v1', practice);
      expect(practice.cumulativeMeritCount).toBe(1);
    });
  });

  describe('addCopyingComment v2', () => {
    it('添加抄经评论时应更新 dayDetails', () => {
      let practice = getDefaultUserPractice();
      practice = addCopyingComment(mockComment, practice);
      expect(practice.dayDetails['2024-06-10']).toBeDefined();
      expect(practice.dayDetails['2024-06-10'].copyingEntries).toHaveLength(1);
    });

    it('同一天既有随喜又有抄经时 dayDetails 应同时包含', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      practice = addCopyingComment(mockComment, practice);
      expect(practice.dayDetails['2024-06-10'].meritVerseId).toBe('v1');
      expect(practice.dayDetails['2024-06-10'].copyingEntries).toHaveLength(1);
    });
  });

  describe('hasCopiedOnDate', () => {
    it('有抄经记录的日期应返回 true', () => {
      let practice = getDefaultUserPractice();
      practice = addCopyingComment(mockComment, practice);
      expect(hasCopiedOnDate('2024-06-10', practice)).toBe(true);
    });

    it('无抄经记录的日期应返回 false', () => {
      const practice = getDefaultUserPractice();
      expect(hasCopiedOnDate('2024-06-10', practice)).toBe(false);
    });
  });

  describe('getDayDetail', () => {
    it('有记录的日期应返回 DayDetail', () => {
      let practice = getDefaultUserPractice();
      practice = addMerit('2024-06-10', 'v1', practice);
      practice = addCopyingComment(mockComment, practice);
      const detail = getDayDetail('2024-06-10', practice);
      expect(detail).not.toBeNull();
      expect(detail!.meritVerseId).toBe('v1');
      expect(detail!.copyingEntries).toHaveLength(1);
    });

    it('无记录的日期应返回 null', () => {
      const practice = getDefaultUserPractice();
      expect(getDayDetail('2024-06-10', practice)).toBeNull();
    });
  });
});
