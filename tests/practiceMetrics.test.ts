import { describe, it, expect } from 'vitest';
import { computePracticeMetrics } from '@/utils/practiceMetrics';
import { getDefaultUserPractice, addMerit, addCopyingComment } from '@/utils/storageSchema';
import {
  createMockComment,
  createUserPracticeWithMeritDays,
  createUserPracticeWithPerfectDays,
} from './helpers';

describe('practiceMetrics', () => {
  describe('perfectDayCount', () => {
    it('同日随喜+抄经才算圆满日，无数据时应为0', () => {
      const practice = getDefaultUserPractice();
      const metrics = computePracticeMetrics(practice, 0, '2024-06-10');
      expect(metrics.perfectDayCount).toBe(0);
    });

    it('仅有随喜无抄经不应算作圆满日', () => {
      const practice = createUserPracticeWithMeritDays(['2024-06-10']);
      const metrics = computePracticeMetrics(practice, 1, '2024-06-10');
      expect(metrics.perfectDayCount).toBe(0);
    });

    it('仅有抄经无随喜不应算作圆满日', () => {
      let practice = getDefaultUserPractice();
      practice = addCopyingComment(createMockComment({ date: '2024-06-10' }), practice);
      const metrics = computePracticeMetrics(practice, 0, '2024-06-10');
      expect(metrics.perfectDayCount).toBe(0);
    });

    it('同日随喜+抄经应算作1个圆满日', () => {
      const practice = createUserPracticeWithPerfectDays(['2024-06-10']);
      const metrics = computePracticeMetrics(practice, 1, '2024-06-10');
      expect(metrics.perfectDayCount).toBe(1);
    });

    it('多日圆满应正确计数', () => {
      const practice = createUserPracticeWithPerfectDays([
        '2024-06-10',
        '2024-06-11',
        '2024-06-12',
      ]);
      const metrics = computePracticeMetrics(practice, 3, '2024-06-12');
      expect(metrics.perfectDayCount).toBe(3);
    });

    it('混合圆满与非圆满日应只统计圆满日', () => {
      let practice = createUserPracticeWithPerfectDays(['2024-06-10', '2024-06-12']);
      practice = addMerit('2024-06-11', 'v2', practice);
      const metrics = computePracticeMetrics(practice, 3, '2024-06-12');
      expect(metrics.perfectDayCount).toBe(2);
    });
  });

  describe('currentMonthMeritDays', () => {
    it('无随喜记录时应为0', () => {
      const practice = getDefaultUserPractice();
      const metrics = computePracticeMetrics(practice, 0, '2024-06-10');
      expect(metrics.currentMonthMeritDays).toBe(0);
    });

    it('应只统计本月随喜天数', () => {
      const practice = createUserPracticeWithMeritDays([
        '2024-06-01',
        '2024-06-15',
        '2024-06-30',
        '2024-05-30',
        '2024-07-01',
      ]);
      const metrics = computePracticeMetrics(practice, 1, '2024-06-20');
      expect(metrics.currentMonthMeritDays).toBe(3);
    });

    it('跨月边界场景：月末最后一天应只统计当月', () => {
      const practice = createUserPracticeWithMeritDays([
        '2024-06-29',
        '2024-06-30',
        '2024-07-01',
      ]);
      const metrics = computePracticeMetrics(practice, 3, '2024-06-30');
      expect(metrics.currentMonthMeritDays).toBe(2);
    });

    it('跨月边界场景：月初第一天应只统计当月', () => {
      const practice = createUserPracticeWithMeritDays([
        '2024-06-30',
        '2024-07-01',
        '2024-07-02',
      ]);
      const metrics = computePracticeMetrics(practice, 3, '2024-07-01');
      expect(metrics.currentMonthMeritDays).toBe(2);
    });

    it('跨年场景应正确区分月份', () => {
      const practice = createUserPracticeWithMeritDays([
        '2023-12-31',
        '2024-01-01',
        '2024-01-02',
      ]);
      const metrics = computePracticeMetrics(practice, 3, '2024-01-15');
      expect(metrics.currentMonthMeritDays).toBe(2);
    });
  });

  describe('totalCopyingChars', () => {
    it('无抄经记录时应为0', () => {
      const practice = getDefaultUserPractice();
      const metrics = computePracticeMetrics(practice, 0);
      expect(metrics.totalCopyingChars).toBe(0);
    });

    it('单条抄经应正确统计字数', () => {
      let practice = getDefaultUserPractice();
      practice = addCopyingComment(
        createMockComment({ content: '一二三四五六七八九十' }),
        practice
      );
      const metrics = computePracticeMetrics(practice, 0);
      expect(metrics.totalCopyingChars).toBe(10);
    });

    it('多条抄经应累加字数', () => {
      let practice = getDefaultUserPractice();
      practice = addCopyingComment(createMockComment({ content: '一二三四五' }), practice);
      practice = addCopyingComment(createMockComment({ content: '六七八九十' }), practice);
      practice = addCopyingComment(createMockComment({ content: '十一十二十三十四' }), practice);
      const metrics = computePracticeMetrics(practice, 0);
      expect(metrics.totalCopyingChars).toBe(18);
    });

    it('应包含所有历史抄经记录字数', () => {
      const practice = createUserPracticeWithPerfectDays([
        '2024-06-10',
        '2024-06-11',
      ]);
      const expectedChars = practice.copyingHistory.reduce(
        (sum, c) => sum + c.content.length,
        0
      );
      const metrics = computePracticeMetrics(practice, 2);
      expect(metrics.totalCopyingChars).toBe(expectedChars);
    });
  });

  describe('hasMeritAndCopying', () => {
    it('无随喜无抄经时应为false', () => {
      const practice = getDefaultUserPractice();
      const metrics = computePracticeMetrics(practice, 0);
      expect(metrics.hasMeritAndCopying).toBe(false);
    });

    it('仅有随喜无抄经时应为false', () => {
      const practice = createUserPracticeWithMeritDays(['2024-06-10']);
      const metrics = computePracticeMetrics(practice, 1);
      expect(metrics.hasMeritAndCopying).toBe(false);
    });

    it('仅有抄经无随喜时应为false', () => {
      let practice = getDefaultUserPractice();
      practice = addCopyingComment(createMockComment(), practice);
      const metrics = computePracticeMetrics(practice, 0);
      expect(metrics.hasMeritAndCopying).toBe(false);
    });

    it('既有随喜又有抄经时应为true', () => {
      let practice = createUserPracticeWithMeritDays(['2024-06-10']);
      practice = addCopyingComment(createMockComment({ date: '2024-06-11' }), practice);
      const metrics = computePracticeMetrics(practice, 1);
      expect(metrics.hasMeritAndCopying).toBe(true);
    });

    it('随喜与抄经不同日也应为true', () => {
      let practice = createUserPracticeWithMeritDays(['2024-06-10']);
      practice = addCopyingComment(createMockComment({ date: '2024-06-15' }), practice);
      const metrics = computePracticeMetrics(practice, 1);
      expect(metrics.hasMeritAndCopying).toBe(true);
    });
  });

  describe('基础字段', () => {
    it('应正确返回 meritDaysCount', () => {
      const practice = createUserPracticeWithMeritDays([
        '2024-06-10',
        '2024-06-11',
        '2024-06-12',
      ]);
      const metrics = computePracticeMetrics(practice, 3);
      expect(metrics.meritDaysCount).toBe(3);
    });

    it('应正确返回 cumulativeMeritCount', () => {
      const practice = createUserPracticeWithMeritDays(['2024-06-10', '2024-06-11']);
      const metrics = computePracticeMetrics(practice, 2);
      expect(metrics.cumulativeMeritCount).toBe(2);
    });

    it('应正确返回 copyingCount', () => {
      const practice = createUserPracticeWithPerfectDays(['2024-06-10', '2024-06-11']);
      const metrics = computePracticeMetrics(practice, 2);
      expect(metrics.copyingCount).toBe(2);
    });

    it('应透传 streakDays 参数', () => {
      const practice = getDefaultUserPractice();
      const metrics = computePracticeMetrics(practice, 7);
      expect(metrics.streakDays).toBe(7);
    });
  });
});
