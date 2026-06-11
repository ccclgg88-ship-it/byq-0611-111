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

export interface UserPractice {
  schemaVersion: number;
  meritDays: string[];
  copyingCount: number;
  meritHistory: Record<string, string>;
  copyingHistory: Comment[];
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
