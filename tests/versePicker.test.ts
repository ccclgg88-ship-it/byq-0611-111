import { describe, it, expect } from 'vitest';
import { simpleHash, isLeapYear, normalizeDate, pickVerse } from '@/utils/versePicker';
import type { Verse } from '@/types';

const mockVerses: Verse[] = [
  { id: 'v1', original: '偈语1', translation: '释义1', source: '出处1' },
  { id: 'v2', original: '偈语2', translation: '释义2', source: '出处2' },
  { id: 'v3', original: '偈语3', translation: '释义3', source: '出处3' },
  { id: 'v4', original: '偈语4', translation: '释义4', source: '出处4' },
  { id: 'v5', original: '偈语5', translation: '释义5', source: '出处5' },
];

describe('versePicker', () => {
  describe('simpleHash', () => {
    it('相同输入应产生相同哈希值', () => {
      const hash1 = simpleHash('2024-01-01');
      const hash2 = simpleHash('2024-01-01');
      expect(hash1).toBe(hash2);
    });

    it('不同输入应产生不同哈希值', () => {
      const hash1 = simpleHash('2024-01-01');
      const hash2 = simpleHash('2024-01-02');
      expect(hash1).not.toBe(hash2);
    });

    it('空字符串应返回0', () => {
      expect(simpleHash('')).toBe(0);
    });

    it('应正确计算哈希值', () => {
      expect(simpleHash('a')).toBe(97);
      expect(simpleHash('ab')).toBe(97 * 31 + 98);
    });
  });

  describe('isLeapYear', () => {
    it('2024年是闰年（能被4整除但不能被100整除）', () => {
      expect(isLeapYear(new Date('2024-01-01'))).toBe(true);
    });

    it('2023年不是闰年', () => {
      expect(isLeapYear(new Date('2023-01-01'))).toBe(false);
    });

    it('2000年是闰年（能被400整除）', () => {
      expect(isLeapYear(new Date('2000-01-01'))).toBe(true);
    });

    it('1900年不是闰年（能被100整除但不能被400整除）', () => {
      expect(isLeapYear(new Date('1900-01-01'))).toBe(false);
    });
  });

  describe('normalizeDate', () => {
    it('应返回标准格式 YYYY-MM-DD', () => {
      expect(normalizeDate('2024-1-1')).toBe('2024-01-01');
      expect(normalizeDate('2024-12-31')).toBe('2024-12-31');
    });

    it('闰年2月29日应映射为2月28日', () => {
      expect(normalizeDate('2024-02-29')).toBe('2024-02-28');
    });

    it('非2月29日应保持原样', () => {
      expect(normalizeDate('2024-02-28')).toBe('2024-02-28');
      expect(normalizeDate('2024-03-01')).toBe('2024-03-01');
    });
  });

  describe('pickVerse', () => {
    it('同一日期应始终返回同一偈语', () => {
      const verse1 = pickVerse('2024-06-11', mockVerses);
      const verse2 = pickVerse('2024-06-11', mockVerses);
      expect(verse1.id).toBe(verse2.id);
    });

    it('不同日期应返回不同偈语（大概率）', () => {
      const verse1 = pickVerse('2024-06-11', mockVerses);
      const verse2 = pickVerse('2024-06-12', mockVerses);
      expect(verse1.id).not.toBe(verse2.id);
    });

    it('闰年2月29日应与2月28日返回同一偈语', () => {
      const verseFeb28 = pickVerse('2024-02-28', mockVerses);
      const verseFeb29 = pickVerse('2024-02-29', mockVerses);
      expect(verseFeb28.id).toBe(verseFeb29.id);
    });

    it('空偈语数组应抛出错误', () => {
      expect(() => pickVerse('2024-06-11', [])).toThrow('verses array cannot be empty');
    });

    it('返回的偈语应在数组范围内', () => {
      const verse = pickVerse('2024-06-11', mockVerses);
      const ids = mockVerses.map(v => v.id);
      expect(ids).toContain(verse.id);
    });
  });
});
