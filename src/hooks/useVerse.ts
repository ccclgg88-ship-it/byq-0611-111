import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { isTomorrow as checkIsTomorrow } from '@/utils/dateUtils';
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

  const loadedDatesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const isTomorrowDate = checkIsTomorrow(currentDate);
    const hasLoaded = loadedDatesRef.current.has(currentDate);
    if (!selectedVerse && !isLoading && !hasLoaded) {
      loadedDatesRef.current.add(currentDate);
      loadVerseForDate(currentDate);
    }
    if (isTomorrowDate && !hasLoaded) {
      loadedDatesRef.current.add(currentDate);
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
