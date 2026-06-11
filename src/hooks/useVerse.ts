import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { isTomorrow as checkIsTomorrow } from '@/utils/dateUtils';

export function useVerse() {
  const state = useAppStore();
  const {
    currentDate,
    selectedVerse,
    isLoading,
    loadVerseForDate,
  } = state;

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

  return state;
}
