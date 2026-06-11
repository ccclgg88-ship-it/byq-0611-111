import type { Verse } from '@/types';

export function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const charCode = str.charCodeAt(i);
    hash = hash * 31 + charCode;
  }
  return hash;
}

export function isLeapYear(date: Date): boolean {
  const year = date.getFullYear();
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * 处理闰年2月29日的日期标准化
 * 规则：当输入日期为闰年的2月29日时，将其映射为同年的2月28日，
 * 确保在非闰年时也能匹配到相同的经文，保持每年同一天的选择一致性
 */
export function normalizeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (month === 2 && day === 29) {
    const year = date.getFullYear();
    return `${year}-02-28`;
  }

  const formattedMonth = String(month).padStart(2, '0');
  const formattedDay = String(day).padStart(2, '0');
  return `${date.getFullYear()}-${formattedMonth}-${formattedDay}`;
}

export function pickVerse(dateStr: string, verses: Verse[]): Verse {
  if (verses.length === 0) {
    throw new Error('verses array cannot be empty');
  }

  const normalizedDate = normalizeDate(dateStr);
  const hash = simpleHash(normalizedDate);
  const index = Math.abs(hash) % verses.length;
  return verses[index];
}
