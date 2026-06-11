export interface Verse {
  id: string;
  original: string;
  translation: string;
  source: string;
  pinyin?: string;
}

export interface Comment {
  id: string;
  verseId: string;
  date: string;
  content: string;
  createdAt: number;
  userAvatar: string;
  userName: string;
}

export interface DayDetail {
  meritVerseId?: string;
  copyingEntries: Comment[];
}

export interface UserPractice {
  schemaVersion: number;
  meritDays: string[];
  copyingCount: number;
  meritHistory: Record<string, string>;
  copyingHistory: Comment[];
  dayDetails: Record<string, DayDetail>;
  cumulativeMeritCount: number;
  unlockedAchievements: Record<string, number>;
}

export interface AppState {
  currentDate: string;
  selectedVerse: Verse | null;
  isLoading: boolean;
  meritCount: number;
  comments: Comment[];
  writingMode: 'horizontal' | 'vertical';
  sidebarOpen: boolean;
}

export type DateOffset = -1 | 0 | 1;

export interface FavoriteEntry {
  id: string;
  verse: Verse;
  favoritedAt: number;
  note?: string;
}

export type FontSize = 'small' | 'medium' | 'large';

export const FONT_SIZE_CONFIG: Record<FontSize, { label: string; original: string; translation: string; pinyin: string }> = {
  small: { label: '小', original: 'text-lg', translation: 'text-sm', pinyin: 'text-xs' },
  medium: { label: '标准', original: 'text-2xl', translation: 'text-base', pinyin: 'text-sm' },
  large: { label: '大', original: 'text-3xl', translation: 'text-lg', pinyin: 'text-base' },
};

export const FONT_SIZE_VERTICAL_CONFIG: Record<FontSize, { original: string }> = {
  small: { original: 'text-lg' },
  medium: { original: 'text-xl' },
  large: { original: 'text-2xl' },
};

