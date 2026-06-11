import { create } from 'zustand';
import type { Verse, Comment, UserPractice, DayDetail, FavoriteEntry, FontSize } from '@/types';
import type { AchievementDefinition } from '@/types/achievement';
import verses from '@/../mock/verses.json';
import comments from '@/../mock/comments.json';
import {
  loadUserPractice,
  saveUserPractice,
  hasMeritedToday,
  addMerit,
  addCopyingComment,
  computeStreakDays,
  getDayDetail,
  loadFavorites,
  toggleFavoriteByVerse,
  removeFavoriteById,
  batchRemoveFavorites,
  isVerseFavorited,
  loadFontSize,
  saveFontSize,
  removeFavoriteByVerseId,
  clearAllFavorites,
} from '@/utils/storageSchema';
import { syncAchievements } from '@/utils/achievementEngine';
import { pickVerse } from '@/utils/versePicker';
import { filterBadWords, BADWORD_ERROR_MESSAGE } from '@/utils/badwordFilter';
import { isTomorrow as checkIsTomorrow, getTodayString } from '@/utils/dateUtils';

interface AppState {
  currentDate: string;
  selectedVerse: Verse | null;
  isLoading: boolean;
  meritCount: number;
  comments: Comment[];
  writingMode: 'horizontal' | 'vertical';
  sidebarOpen: boolean;
  userPractice: UserPractice;
  streakDays: number;
  achievementPanelOpen: boolean;
  unlockToastQueue: AchievementDefinition[];
  fontSize: FontSize;
  favorites: FavoriteEntry[];
}

interface AppActions {
  setCurrentDate: (date: string) => void;
  setSelectedVerse: (verse: Verse | null) => void;
  setLoading: (loading: boolean) => void;
  incrementMeritCount: () => void;
  addComment: (comment: Comment) => void;
  setWritingMode: (mode: 'horizontal' | 'vertical') => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  hasTodayMerited: () => boolean;
  loadVerseForDate: (date: string) => Promise<void>;
  handleMerit: () => Promise<void>;
  submitCopying: (content: string) => Promise<{ success: boolean; message: string }>;
  navigateToDate: (date: string) => void;
  getDayDetailForDate: (date: string) => DayDetail | null;
  openAchievementPanel: () => void;
  closeAchievementPanel: () => void;
  checkAchievements: () => void;
  dismissUnlockToast: () => void;
  setFontSize: (size: FontSize) => void;
  toggleFavorite: (verse: Verse) => boolean;
  removeFavorite: (favoriteId: string) => void;
  batchUnfavorite: (favoriteIds: string[]) => void;
  clearFavorites: () => void;
  isFavorited: (verseId: string) => boolean;
}

type AppStore = AppState & AppActions;

const getTodayDate = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const initialPractice = loadUserPractice();
const initialToday = getTodayString();
const initialFavorites = loadFavorites();
const initialFontSize = loadFontSize();

export const useAppStore = create<AppStore>((set, get) => ({
  currentDate: getTodayDate(),
  selectedVerse: null,
  isLoading: false,
  meritCount: 0,
  comments: [],
  writingMode: 'vertical',
  sidebarOpen: false,
  userPractice: initialPractice,
  streakDays: computeStreakDays(initialPractice, initialToday),
  achievementPanelOpen: false,
  unlockToastQueue: [],
  fontSize: initialFontSize,
  favorites: initialFavorites,

  setCurrentDate: (date: string) => set({ currentDate: date }),

  setSelectedVerse: (verse: Verse | null) => set({ selectedVerse: verse }),

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  incrementMeritCount: () => set((state) => ({ meritCount: state.meritCount + 1 })),

  addComment: (comment: Comment) =>
    set((state) => ({ comments: [comment, ...state.comments] })),

  setWritingMode: (mode: 'horizontal' | 'vertical') => set({ writingMode: mode }),

  setFontSize: (size: FontSize) => {
    saveFontSize(size);
    set({ fontSize: size });
  },

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),

  hasTodayMerited: () => {
    const { currentDate, userPractice } = get();
    return hasMeritedToday(currentDate, userPractice);
  },

  openAchievementPanel: () => set({ achievementPanelOpen: true }),

  closeAchievementPanel: () => set({ achievementPanelOpen: false }),

  dismissUnlockToast: () =>
    set((state) => ({ unlockToastQueue: state.unlockToastQueue.slice(1) })),

  checkAchievements: () => {
    const { userPractice, streakDays, unlockToastQueue } = get();
    const todayStr = getTodayString();
    const { practice: updated, newlyUnlocked } = syncAchievements(
      userPractice,
      streakDays,
      todayStr
    );

    if (newlyUnlocked.length === 0) return;

    saveUserPractice(updated);
    set({
      userPractice: updated,
      unlockToastQueue: [...unlockToastQueue, ...newlyUnlocked],
    });
  },

  loadVerseForDate: async (date: string) => {
    const { setLoading, setCurrentDate } = get();

    setLoading(true);
    setCurrentDate(date);

    await new Promise((resolve) => setTimeout(resolve, 800));

    const isTomorrowDate = checkIsTomorrow(date);

    if (isTomorrowDate) {
      set({
        selectedVerse: null,
        comments: [],
        isLoading: false,
      });
      return;
    }

    const verse = pickVerse(date, verses as Verse[]);
    const dateComments = (comments as Comment[]).filter((c) => c.date === date);

    set({
      selectedVerse: verse,
      comments: dateComments,
      isLoading: false,
    });
  },

  handleMerit: async () => {
    const { currentDate, selectedVerse, userPractice } = get();

    if (!selectedVerse) {
      return;
    }

    if (hasMeritedToday(currentDate, userPractice)) {
      return;
    }

    const updatedPractice = addMerit(currentDate, selectedVerse.id, userPractice);
    saveUserPractice(updatedPractice);

    const todayStr = getTodayString();
    set((state) => ({
      userPractice: updatedPractice,
      meritCount: state.meritCount + 1,
      streakDays: computeStreakDays(updatedPractice, todayStr),
    }));

    get().checkAchievements();
  },

  submitCopying: async (content: string) => {
    const { currentDate, selectedVerse, userPractice } = get();

    if (!selectedVerse) {
      return { success: false, message: '请先选择偈语' };
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      return { success: false, message: '抄写内容不能为空' };
    }

    if (trimmedContent.length < 20) {
      return { success: false, message: '抄写心得至少需要20个字' };
    }

    if (trimmedContent.length > 500) {
      return { success: false, message: '抄写心得不能超过500个字' };
    }

    const filterResult = filterBadWords(trimmedContent);
    if (filterResult.hasBadWord) {
      return {
        success: false,
        message: BADWORD_ERROR_MESSAGE,
      };
    }

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      verseId: selectedVerse.id,
      date: currentDate,
      content: trimmedContent,
      createdAt: Date.now(),
      userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
      userName: '修行者',
    };

    const updatedPractice = addCopyingComment(newComment, userPractice);
    saveUserPractice(updatedPractice);

    set((state) => ({
      userPractice: updatedPractice,
      comments: [newComment, ...state.comments],
    }));

    get().checkAchievements();

    return { success: true, message: '抄写成功，功德无量！' };
  },

  navigateToDate: (date: string) => {
    const { sidebarOpen, loadVerseForDate } = get();
    if (sidebarOpen) {
      set({ sidebarOpen: false });
    }
    loadVerseForDate(date);
  },

  getDayDetailForDate: (date: string) => {
    const { userPractice } = get();
    return getDayDetail(date, userPractice);
  },

  toggleFavorite: (verse: Verse) => {
    const { favorites } = get();
    const result = toggleFavoriteByVerse(verse, favorites);
    set({ favorites: result.favorites });
    return result.added;
  },

  removeFavorite: (favoriteId: string) => {
    const { favorites } = get();
    const updated = removeFavoriteById(favoriteId, favorites);
    set({ favorites: updated });
  },

  batchUnfavorite: (favoriteIds: string[]) => {
    const { favorites } = get();
    const updated = batchRemoveFavorites(favoriteIds, favorites);
    set({ favorites: updated });
  },

  clearFavorites: () => {
    const updated = clearAllFavorites();
    set({ favorites: updated });
  },

  isFavorited: (verseId: string) => {
    const { favorites } = get();
    return isVerseFavorited(verseId, favorites);
  },
}));
