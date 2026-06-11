import { create } from 'zustand';
import type { Verse, Comment, UserPractice } from '@/types';
import verses from '@/../mock/verses.json';
import comments from '@/../mock/comments.json';
import {
  loadUserPractice,
  saveUserPractice,
  hasMeritedToday,
  addMerit,
  addCopyingComment,
} from '@/utils/storageSchema';
import { pickVerse } from '@/utils/versePicker';
import { filterBadWords, BADWORD_ERROR_MESSAGE } from '@/utils/badwordFilter';
import { isTomorrow as checkIsTomorrow } from '@/utils/dateUtils';

interface AppState {
  currentDate: string;
  selectedVerse: Verse | null;
  isLoading: boolean;
  meritCount: number;
  comments: Comment[];
  writingMode: 'horizontal' | 'vertical';
  sidebarOpen: boolean;
  userPractice: UserPractice;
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
}

type AppStore = AppState & AppActions;

const getTodayDate = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const useAppStore = create<AppStore>((set, get) => ({
  currentDate: getTodayDate(),
  selectedVerse: null,
  isLoading: false,
  meritCount: 0,
  comments: [],
  writingMode: 'vertical',
  sidebarOpen: false,
  userPractice: loadUserPractice(),

  setCurrentDate: (date: string) => set({ currentDate: date }),

  setSelectedVerse: (verse: Verse | null) => set({ selectedVerse: verse }),

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  incrementMeritCount: () => set((state) => ({ meritCount: state.meritCount + 1 })),

  addComment: (comment: Comment) =>
    set((state) => ({ comments: [comment, ...state.comments] })),

  setWritingMode: (mode: 'horizontal' | 'vertical') => set({ writingMode: mode }),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),

  hasTodayMerited: () => {
    const { currentDate, userPractice } = get();
    return hasMeritedToday(currentDate, userPractice);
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

    set((state) => ({
      userPractice: updatedPractice,
      meritCount: state.meritCount + 1,
    }));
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

    return { success: true, message: '抄写成功，功德无量！' };
  },
}));
