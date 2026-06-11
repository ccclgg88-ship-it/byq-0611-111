import type { UserPractice, Comment, DayDetail, FavoriteEntry, Verse, FontSize } from '@/types';
import { retroactiveUnlockAll } from '@/utils/achievementEngine';
import { getTodayString } from '@/utils/dateUtils';

export const STORAGE_KEY = 'daily_verse_practice_v3';
export const CURRENT_SCHEMA_VERSION = 3;

export function getDefaultUserPractice(): UserPractice {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    meritDays: [],
    copyingCount: 0,
    meritHistory: {},
    copyingHistory: [],
    dayDetails: {},
    cumulativeMeritCount: 0,
    unlockedAchievements: {},
  };
}

interface V1Practice {
  schemaVersion: number;
  meritDays: string[];
  copyingCount: number;
  meritHistory: Record<string, string>;
  copyingHistory: Comment[];
}

interface V2Practice extends V1Practice {
  dayDetails: Record<string, DayDetail>;
  cumulativeMeritCount: number;
}

function migrateV0ToV1(data: Record<string, unknown>): V1Practice {
  return {
    schemaVersion: 1,
    meritDays: Array.isArray(data.meritDays) ? data.meritDays as string[] : [],
    copyingCount: typeof data.copyingCount === 'number' ? data.copyingCount : 0,
    meritHistory: typeof data.meritHistory === 'object' && data.meritHistory !== null ? data.meritHistory as Record<string, string> : {},
    copyingHistory: Array.isArray(data.copyingHistory) ? data.copyingHistory as UserPractice['copyingHistory'] : [],
  };
}

function migrateV1ToV2(v1: V1Practice): V2Practice {
  const dayDetails: Record<string, DayDetail> = {};

  for (const dateStr of v1.meritDays) {
    const verseId = v1.meritHistory[dateStr];
    dayDetails[dateStr] = {
      meritVerseId: verseId,
      copyingEntries: [],
    };
  }

  for (const comment of v1.copyingHistory) {
    const dateStr = comment.date;
    if (!dayDetails[dateStr]) {
      dayDetails[dateStr] = { copyingEntries: [] };
    }
    dayDetails[dateStr].copyingEntries.push(comment);
  }

  return {
    ...v1,
    schemaVersion: 2,
    dayDetails,
    cumulativeMeritCount: v1.meritDays.length,
  };
}

function migrateV2ToV3(v2: V2Practice): UserPractice {
  const base: UserPractice = {
    ...v2,
    schemaVersion: 3,
    unlockedAchievements: {},
  };
  const streak = computeStreakDays(base, getTodayString());
  return retroactiveUnlockAll(base, streak);
}

export function migrateSchema(data: unknown): UserPractice {
  if (!data || typeof data !== 'object') {
    return getDefaultUserPractice();
  }

  const record = data as Record<string, unknown>;

  if (record.schemaVersion === CURRENT_SCHEMA_VERSION) {
    const practice = data as UserPractice;
    return {
      ...practice,
      unlockedAchievements: practice.unlockedAchievements || {},
    };
  }

  let result: V1Practice | V2Practice | UserPractice;

  if (record.schemaVersion === undefined) {
    result = migrateV0ToV1(record);
  } else if (record.schemaVersion === 1) {
    result = record as unknown as V1Practice;
  } else if (record.schemaVersion === 2) {
    result = record as unknown as V2Practice;
  } else {
    return getDefaultUserPractice();
  }

  if ((result as V1Practice).schemaVersion < 2) {
    result = migrateV1ToV2(result as V1Practice);
  }

  if ((result as V2Practice).schemaVersion < 3) {
    result = migrateV2ToV3(result as V2Practice);
  }

  return result as UserPractice;
}

export function loadUserPractice(): UserPractice {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const v2Raw = localStorage.getItem('daily_verse_practice_v2');
      if (v2Raw) {
        const v2Data = JSON.parse(v2Raw);
        const migrated = migrateSchema(v2Data);
        saveUserPractice(migrated);
        localStorage.removeItem('daily_verse_practice_v2');
        return migrated;
      }
      const oldRaw = localStorage.getItem('daily_verse_practice_v1');
      if (oldRaw) {
        const oldData = JSON.parse(oldRaw);
        const migrated = migrateSchema(oldData);
        saveUserPractice(migrated);
        localStorage.removeItem('daily_verse_practice_v1');
        return migrated;
      }
      return getDefaultUserPractice();
    }
    const data = JSON.parse(raw);
    return migrateSchema(data);
  } catch (e) {
    console.error('Failed to load user practice:', e);
    return getDefaultUserPractice();
  }
}

export function saveUserPractice(practice: UserPractice): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(practice));
  } catch (e) {
    console.error('Failed to save user practice:', e);
  }
}

export function hasMeritedToday(dateStr: string, practice: UserPractice): boolean {
  return practice.meritDays.includes(dateStr);
}

export function hasCopiedOnDate(dateStr: string, practice: UserPractice): boolean {
  const detail = practice.dayDetails[dateStr];
  return !!detail && detail.copyingEntries.length > 0;
}

export function getDayDetail(dateStr: string, practice: UserPractice): DayDetail | null {
  return practice.dayDetails[dateStr] || null;
}

export function computeStreakDays(practice: UserPractice, todayStr: string): number {
  if (practice.meritDays.length === 0) return 0;

  const sorted = [...practice.meritDays].sort().reverse();
  const todayMerited = practice.meritDays.includes(todayStr);
  const startDate = todayMerited ? todayStr : (() => {
    const d = new Date(todayStr);
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  let streak = 0;
  let current = startDate;

  for (let i = 0; i < 1000; i++) {
    if (sorted.includes(current)) {
      streak++;
      const d = new Date(current);
      d.setDate(d.getDate() - 1);
      current = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    } else {
      break;
    }
  }

  return streak;
}

export function addMerit(dateStr: string, verseId: string, practice: UserPractice): UserPractice {
  if (hasMeritedToday(dateStr, practice)) {
    return practice;
  }

  const dayDetails = { ...practice.dayDetails };
  dayDetails[dateStr] = {
    ...dayDetails[dateStr] || { copyingEntries: [] },
    meritVerseId: verseId,
  };

  return {
    ...practice,
    meritDays: [...practice.meritDays, dateStr],
    meritHistory: {
      ...practice.meritHistory,
      [dateStr]: verseId,
    },
    dayDetails,
    cumulativeMeritCount: practice.cumulativeMeritCount + 1,
  };
}

export function addCopyingComment(comment: Comment, practice: UserPractice): UserPractice {
  const dayDetails = { ...practice.dayDetails };
  const dateStr = comment.date;
  const existing = dayDetails[dateStr] || { copyingEntries: [] };
  dayDetails[dateStr] = {
    ...existing,
    copyingEntries: [...existing.copyingEntries, comment],
  };

  return {
    ...practice,
    copyingCount: practice.copyingCount + 1,
    copyingHistory: [comment, ...practice.copyingHistory],
    dayDetails,
  };
}

// ========== 收藏功能 ==========
export const FAVORITES_STORAGE_KEY = 'daily_verse_favorites_v1';
export const FONT_SIZE_STORAGE_KEY = 'daily_verse_font_size_v1';
export const DEFAULT_FONT_SIZE: FontSize = 'medium';

export function loadFavorites(): FavoriteEntry[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter((item) => item && item.verse && item.verse.id);
  } catch (e) {
    console.error('Failed to load favorites:', e);
    return [];
  }
}

export function saveFavorites(favorites: FavoriteEntry[]): void {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  } catch (e) {
    console.error('Failed to save favorites:', e);
  }
}

export function isVerseFavorited(verseId: string, favorites: FavoriteEntry[]): boolean {
  return favorites.some((f) => f.verse.id === verseId);
}

export function toggleFavoriteByVerse(
  verse: Verse,
  favorites: FavoriteEntry[]
): { favorites: FavoriteEntry[]; added: boolean } {
  const existingIndex = favorites.findIndex((f) => f.verse.id === verse.id);
  if (existingIndex !== -1) {
    const updated = favorites.filter((_, i) => i !== existingIndex);
    saveFavorites(updated);
    return { favorites: updated, added: false };
  }
  const newEntry: FavoriteEntry = {
    id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    verse,
    favoritedAt: Date.now(),
  };
  const updated = [newEntry, ...favorites];
  saveFavorites(updated);
  return { favorites: updated, added: true };
}

export function removeFavoriteById(favoriteId: string, favorites: FavoriteEntry[]): FavoriteEntry[] {
  const updated = favorites.filter((f) => f.id !== favoriteId);
  saveFavorites(updated);
  return updated;
}

export function removeFavoriteByVerseId(verseId: string, favorites: FavoriteEntry[]): FavoriteEntry[] {
  const updated = favorites.filter((f) => f.verse.id !== verseId);
  saveFavorites(updated);
  return updated;
}

export function batchRemoveFavorites(favoriteIds: string[], favorites: FavoriteEntry[]): FavoriteEntry[] {
  const idSet = new Set(favoriteIds);
  const updated = favorites.filter((f) => !idSet.has(f.id));
  saveFavorites(updated);
  return updated;
}

export function clearAllFavorites(): FavoriteEntry[] {
  saveFavorites([]);
  return [];
}

// ========== 字体大小 ==========
export function loadFontSize(): FontSize {
  try {
    const raw = localStorage.getItem(FONT_SIZE_STORAGE_KEY);
    if (!raw) return DEFAULT_FONT_SIZE;
    if (raw === 'small' || raw === 'medium' || raw === 'large') {
      return raw as FontSize;
    }
    return DEFAULT_FONT_SIZE;
  } catch (e) {
    console.error('Failed to load font size:', e);
    return DEFAULT_FONT_SIZE;
  }
}

export function saveFontSize(size: FontSize): void {
  try {
    localStorage.setItem(FONT_SIZE_STORAGE_KEY, size);
  } catch (e) {
    console.error('Failed to save font size:', e);
  }
}
