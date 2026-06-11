import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Verse, Comment, UserPractice } from '@/types';

interface UseVerseReturn {
  currentDate: string;
  selectedVerse: Verse | null;
  isLoading: boolean;
  meritCount: number;
  comments: Comment[];
  writingMode: 'horizontal' | 'vertical';
  sidebarOpen: boolean;
  userPractice: UserPractice;
  setCurrentDate: (date: string) => void;
  setSelectedVerse: (verse: Verse | null) => void;
  setLoading: (loading: boolean) => void;
  incrementMeritCount: () => void;
  addComment: (comment: Comment) => void;
  setWritingMode: (mode: 'horizontal' | 'vertical') => void;
  toggleSidebar: () => void;
  loadVerseForDate: (date: string) => Promise<void>;
  handleMerit: () => Promise<void>;
  submitCopying: (content: string) => Promise<{ success: boolean; message: string }>;
}

export function useVerse(): UseVerseReturn {
  const {
    currentDate,
    selectedVerse,
    isLoading,
    meritCount,
    comments,
    writingMode,
    sidebarOpen,
    userPractice,
    setCurrentDate,
    setSelectedVerse,
    setLoading,
    incrementMeritCount,
    addComment,
    setWritingMode,
    toggleSidebar,
    loadVerseForDate,
    handleMerit,
    submitCopying,
  } = useAppStore();

  useEffect(() => {
    if (!selectedVerse && !isLoading) {
      loadVerseForDate(currentDate);
    }
  }, [currentDate, selectedVerse, isLoading, loadVerseForDate]);

  return {
    currentDate,
    selectedVerse,
    isLoading,
    meritCount,
    comments,
    writingMode,
    sidebarOpen,
    userPractice,
    setCurrentDate,
    setSelectedVerse,
    setLoading,
    incrementMeritCount,
    addComment,
    setWritingMode,
    toggleSidebar,
    loadVerseForDate,
    handleMerit,
    submitCopying,
  };
}
