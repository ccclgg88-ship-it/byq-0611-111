import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  FONT_SIZE_STORAGE_KEY,
  getDefaultUserPractice,
} from '@/utils/storageSchema';
import { setupLocalStorageMock, resetLocalStorageMock, createMockVerse } from './helpers';

vi.useFakeTimers();
vi.setSystemTime(new Date('2024-06-11'));
const localStorageMock = setupLocalStorageMock();
const mockStorage = localStorageMock.mockStorage;
resetLocalStorageMock(mockStorage);
mockStorage.setItem(STORAGE_KEY, JSON.stringify(getDefaultUserPractice()));
mockStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([]));
mockStorage.setItem(FONT_SIZE_STORAGE_KEY, 'medium');

describe('useAppStore 集成测试', () => {
  const todayStr = '2024-06-11';
  const mockVerse = createMockVerse({ id: 'verse-001' });
  let useAppStore: any;

  beforeEach(async () => {
    vi.setSystemTime(new Date(todayStr));
    resetLocalStorageMock(mockStorage);
    mockStorage.setItem(STORAGE_KEY, JSON.stringify(getDefaultUserPractice()));
    mockStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([]));
    mockStorage.setItem(FONT_SIZE_STORAGE_KEY, 'medium');

    const storeModule = await import('@/store/useAppStore');
    useAppStore = storeModule.useAppStore;

    useAppStore.setState({
      currentDate: todayStr,
      selectedVerse: mockVerse,
      userPractice: getDefaultUserPractice(),
      streakDays: 0,
      unlockToastQueue: [],
      favorites: [],
    });
  });

  afterEach(() => {
    if (useAppStore) {
      useAppStore.setState({});
    }
  });

  describe('handleMerit → checkAchievements 链路', () => {
    it('首次随喜后应写入 unlockedAchievements', async () => {
      const store = useAppStore.getState();

      expect(store.userPractice.unlockedAchievements).toEqual({});
      expect(store.streakDays).toBe(0);

      await store.handleMerit();

      const updatedStore = useAppStore.getState();
      expect(updatedStore.userPractice.unlockedAchievements.first_merit).toBeDefined();
      expect(updatedStore.streakDays).toBe(1);

      const savedData = JSON.parse(mockStorage.getItem(STORAGE_KEY) || '{}');
      expect(savedData.unlockedAchievements.first_merit).toBeDefined();
    });

    it('首次随喜后 unlockToastQueue 应入队', async () => {
      const store = useAppStore.getState();

      expect(store.unlockToastQueue).toHaveLength(0);

      await store.handleMerit();

      const updatedStore = useAppStore.getState();
      expect(updatedStore.unlockToastQueue.length).toBeGreaterThan(0);
      expect(updatedStore.unlockToastQueue[0].id).toBe('first_merit');
    });

    it('重复随喜同一天不会二次解锁成就', async () => {
      const store = useAppStore.getState();

      await store.handleMerit();

      const afterFirstMerit = useAppStore.getState();
      const firstMeritUnlockTime = afterFirstMerit.userPractice.unlockedAchievements.first_merit;
      const firstToastQueueLength = afterFirstMerit.unlockToastQueue.length;

      expect(firstMeritUnlockTime).toBeDefined();

      vi.advanceTimersByTime(1000);

      await store.handleMerit();

      const afterSecondMerit = useAppStore.getState();
      expect(afterSecondMerit.userPractice.unlockedAchievements.first_merit).toBe(
        firstMeritUnlockTime
      );
      expect(afterSecondMerit.unlockToastQueue.length).toBe(firstToastQueueLength);
    });

    it('连续随喜7天应解锁精进七日成就', async () => {
      const store = useAppStore.getState();

      for (let i = 0; i < 7; i++) {
        const day = String(5 + i).padStart(2, '0');
        const dateStr = `2024-06-${day}`;
        vi.setSystemTime(new Date(dateStr));

        useAppStore.setState({
          currentDate: dateStr,
        });

        await store.handleMerit();
      }

      const finalStore = useAppStore.getState();
      expect(finalStore.userPractice.unlockedAchievements.streak_7).toBeDefined();
      expect(finalStore.streakDays).toBe(7);

      const toastIds = finalStore.unlockToastQueue.map((t: any) => t.id);
      expect(toastIds).toContain('streak_7');
    });

    it('随喜后应正确更新 cumulativeMeritCount', async () => {
      const store = useAppStore.getState();

      expect(store.userPractice.cumulativeMeritCount).toBe(0);

      await store.handleMerit();

      const updatedStore = useAppStore.getState();
      expect(updatedStore.userPractice.cumulativeMeritCount).toBe(1);

      const savedData = JSON.parse(mockStorage.getItem(STORAGE_KEY) || '{}');
      expect(savedData.cumulativeMeritCount).toBe(1);
    });

    it('未选择偈语时 handleMerit 不应执行任何操作', async () => {
      useAppStore.setState({ selectedVerse: null });

      const store = useAppStore.getState();
      expect(store.selectedVerse).toBeNull();

      await store.handleMerit();

      const updatedStore = useAppStore.getState();
      expect(updatedStore.userPractice.cumulativeMeritCount).toBe(0);
      expect(updatedStore.unlockToastQueue).toHaveLength(0);
    });
  });

  describe('checkAchievements', () => {
    it('无新成就时不应修改 state', () => {
      const store = useAppStore.getState();
      const initialPractice = JSON.stringify(store.userPractice);
      const initialQueueLength = store.unlockToastQueue.length;

      store.checkAchievements();

      const updatedStore = useAppStore.getState();
      expect(JSON.stringify(updatedStore.userPractice)).toBe(initialPractice);
      expect(updatedStore.unlockToastQueue.length).toBe(initialQueueLength);
    });

    it('已有成就不应重复加入 toast 队列', async () => {
      const store = useAppStore.getState();

      await store.handleMerit();

      const afterFirstMerit = useAppStore.getState();
      const queueAfterFirst = afterFirstMerit.unlockToastQueue.length;

      store.checkAchievements();

      const afterCheck = useAppStore.getState();
      expect(afterCheck.unlockToastQueue.length).toBe(queueAfterFirst);
    });
  });
});
