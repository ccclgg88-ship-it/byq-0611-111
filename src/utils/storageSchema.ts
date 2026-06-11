import type { UserPractice, Comment } from '@/types';

export const STORAGE_KEY = 'daily_verse_practice_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export function getDefaultUserPractice(): UserPractice {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    meritDays: [],
    copyingCount: 0,
    meritHistory: {},
    copyingHistory: [],
  };
}

export function migrateSchema(data: unknown): UserPractice {
  if (!data || typeof data !== 'object') {
    return getDefaultUserPractice();
  }

  const record = data as Record<string, unknown>;

  if (record.schemaVersion === CURRENT_SCHEMA_VERSION) {
    return data as UserPractice;
  }

  if (record.schemaVersion === undefined) {
    const migrated: UserPractice = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      meritDays: Array.isArray(record.meritDays) ? record.meritDays as string[] : [],
      copyingCount: typeof record.copyingCount === 'number' ? record.copyingCount : 0,
      meritHistory: typeof record.meritHistory === 'object' && record.meritHistory !== null ? record.meritHistory as Record<string, string> : {},
      copyingHistory: Array.isArray(record.copyingHistory) ? record.copyingHistory as UserPractice['copyingHistory'] : [],
    };
    return migrated;
  }

  return getDefaultUserPractice();
}

export function loadUserPractice(): UserPractice {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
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

export function addMerit(dateStr: string, verseId: string, practice: UserPractice): UserPractice {
  if (hasMeritedToday(dateStr, practice)) {
    return practice;
  }
  return {
    ...practice,
    meritDays: [...practice.meritDays, dateStr],
    meritHistory: {
      ...practice.meritHistory,
      [dateStr]: verseId,
    },
  };
}

export function addCopyingComment(comment: Comment, practice: UserPractice): UserPractice {
  return {
    ...practice,
    copyingCount: practice.copyingCount + 1,
    copyingHistory: [comment, ...practice.copyingHistory],
  };
}
