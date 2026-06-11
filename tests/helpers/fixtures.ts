import type { UserPractice, Comment, DayDetail, Verse, FavoriteEntry } from '@/types';
import { getDefaultUserPractice } from '@/utils/storageSchema';

export function createMockComment(overrides: Partial<Comment> = {}): Comment {
  return {
    id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    verseId: 'v1',
    date: '2024-06-10',
    content: '这是一条测试抄经心得内容，长度超过二十个字用于测试统计',
    createdAt: Date.now(),
    userAvatar: 'https://example.com/avatar.png',
    userName: '测试者',
    ...overrides,
  };
}

export function createMockVerse(overrides: Partial<Verse> = {}): Verse {
  return {
    id: 'verse-001',
    original: '色不异空，空不异色，色即是空，空即是色',
    translation: '物质现象与虚空没有差别，虚空与物质现象也没有差别',
    source: '《心经》',
    pinyin: 'sè bù yì kōng，kōng bù yì sè',
    ...overrides,
  };
}

export function createMockVerseArray(count: number): Verse[] {
  return Array.from({ length: count }, (_, i) =>
    createMockVerse({
      id: `verse-${String(i + 1).padStart(3, '0')}`,
      original: `测试偈语第${i + 1}条`,
      translation: `测试翻译第${i + 1}条`,
    })
  );
}

export function createMockFavoriteEntry(verse: Verse, overrides: Partial<FavoriteEntry> = {}): FavoriteEntry {
  return {
    id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    verse,
    favoritedAt: Date.now(),
    ...overrides,
  };
}

export function createUserPracticeWithMeritDays(dates: string[]): UserPractice {
  const practice = getDefaultUserPractice();
  const dayDetails: Record<string, DayDetail> = {};
  const meritHistory: Record<string, string> = {};

  dates.forEach((date, index) => {
    const verseId = `v${index + 1}`;
    meritHistory[date] = verseId;
    dayDetails[date] = {
      meritVerseId: verseId,
      copyingEntries: [],
    };
  });

  return {
    ...practice,
    meritDays: [...dates],
    meritHistory,
    dayDetails,
    cumulativeMeritCount: dates.length,
  };
}

export function createUserPracticeWithPerfectDays(dates: string[]): UserPractice {
  const practice = createUserPracticeWithMeritDays(dates);
  const dayDetails: Record<string, DayDetail> = { ...practice.dayDetails };
  const copyingHistory: Comment[] = [];

  dates.forEach((date, index) => {
    const comment = createMockComment({
      id: `comment-${index}`,
      date,
      verseId: `v${index + 1}`,
      content: `这是第${index + 1}天的抄经心得内容，长度足够超过二十个字`,
    });
    dayDetails[date] = {
      ...dayDetails[date],
      copyingEntries: [comment],
    };
    copyingHistory.push(comment);
  });

  return {
    ...practice,
    dayDetails,
    copyingHistory,
    copyingCount: dates.length,
  };
}

export function createV2PracticeData(meritDays: string[]): unknown {
  const meritHistory: Record<string, string> = {};
  const dayDetails: Record<string, DayDetail> = {};
  const copyingHistory: Comment[] = [];

  meritDays.forEach((date, index) => {
    const verseId = `v${index + 1}`;
    meritHistory[date] = verseId;
    dayDetails[date] = {
      meritVerseId: verseId,
      copyingEntries: [],
    };
  });

  return {
    schemaVersion: 2,
    meritDays,
    copyingCount: 0,
    meritHistory,
    copyingHistory,
    dayDetails,
    cumulativeMeritCount: meritDays.length,
  };
}
