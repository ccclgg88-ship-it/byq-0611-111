import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  toggleFavoriteByVerse,
  batchRemoveFavorites,
  clearAllFavorites,
  loadFavorites,
  saveFavorites,
  isVerseFavorited,
  FAVORITES_STORAGE_KEY,
  removeFavoriteById,
  removeFavoriteByVerseId,
  STORAGE_KEY,
  FONT_SIZE_STORAGE_KEY,
  getDefaultUserPractice,
} from '@/utils/storageSchema';
import {
  setupLocalStorageMock,
  resetLocalStorageMock,
  createMockVerse,
  createMockFavoriteEntry,
} from './helpers';
import type { Verse, FavoriteEntry } from '@/types';

vi.useFakeTimers();
vi.setSystemTime(new Date('2024-06-11'));
const globalLocalStorageMock = setupLocalStorageMock();
const globalMockStorage = globalLocalStorageMock.mockStorage;
resetLocalStorageMock(globalMockStorage);
globalMockStorage.setItem(STORAGE_KEY, JSON.stringify(getDefaultUserPractice()));
globalMockStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([]));
globalMockStorage.setItem(FONT_SIZE_STORAGE_KEY, 'medium');

describe('收藏模块 - 工具函数', () => {
  let mockVerse1: Verse;
  let mockVerse2: Verse;
  let mockVerse3: Verse;

  beforeEach(() => {
    resetLocalStorageMock(globalMockStorage);
    mockVerse1 = createMockVerse({ id: 'verse-001' });
    mockVerse2 = createMockVerse({ id: 'verse-002' });
    mockVerse3 = createMockVerse({ id: 'verse-003' });
  });

  describe('toggleFavoriteByVerse', () => {
    it('未收藏的偈语应添加到收藏列表', () => {
      const initialFavorites: FavoriteEntry[] = [];

      const result = toggleFavoriteByVerse(mockVerse1, initialFavorites);

      expect(result.added).toBe(true);
      expect(result.favorites).toHaveLength(1);
      expect(result.favorites[0].verse.id).toBe('verse-001');

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(1);
      expect(saved[0].verse.id).toBe('verse-001');
    });

    it('已收藏的偈语应从收藏列表移除', () => {
      const existingEntry = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const initialFavorites: FavoriteEntry[] = [existingEntry];

      const result = toggleFavoriteByVerse(mockVerse1, initialFavorites);

      expect(result.added).toBe(false);
      expect(result.favorites).toHaveLength(0);

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(0);
    });

    it('添加收藏时应生成唯一 id', () => {
      const initialFavorites: FavoriteEntry[] = [];

      const result1 = toggleFavoriteByVerse(mockVerse1, initialFavorites);
      const result2 = toggleFavoriteByVerse(mockVerse2, result1.favorites);

      expect(result2.favorites[0].id).not.toBe(result2.favorites[1].id);
    });

    it('添加收藏时应记录 favoritedAt 时间戳', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const initialFavorites: FavoriteEntry[] = [];
      const result = toggleFavoriteByVerse(mockVerse1, initialFavorites);

      expect(result.favorites[0].favoritedAt).toBe(now);
    });

    it('新收藏应放在列表最前面', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const initialFavorites: FavoriteEntry[] = [entry1];

      const result = toggleFavoriteByVerse(mockVerse2, initialFavorites);

      expect(result.favorites[0].verse.id).toBe('verse-002');
      expect(result.favorites[1].verse.id).toBe('verse-001');
    });
  });

  describe('batchRemoveFavorites', () => {
    it('应批量移除指定 id 的收藏', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const entry2 = createMockFavoriteEntry(mockVerse2, { id: 'fav-2' });
      const entry3 = createMockFavoriteEntry(mockVerse3, { id: 'fav-3' });
      const initialFavorites: FavoriteEntry[] = [entry1, entry2, entry3];

      const result = batchRemoveFavorites(['fav-1', 'fav-3'], initialFavorites);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('fav-2');

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(1);
      expect(saved[0].id).toBe('fav-2');
    });

    it('移除不存在的 id 应不影响现有收藏', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const initialFavorites: FavoriteEntry[] = [entry1];

      const result = batchRemoveFavorites(['fav-not-exist'], initialFavorites);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('fav-1');
    });

    it('空 id 列表应返回原收藏列表', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const initialFavorites: FavoriteEntry[] = [entry1];

      const result = batchRemoveFavorites([], initialFavorites);

      expect(result).toHaveLength(1);
    });
  });

  describe('clearAllFavorites', () => {
    it('应清空所有收藏', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const entry2 = createMockFavoriteEntry(mockVerse2, { id: 'fav-2' });
      saveFavorites([entry1, entry2]);

      const result = clearAllFavorites();

      expect(result).toHaveLength(0);

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(0);
    });

    it('空收藏列表执行清空仍应返回空列表', () => {
      const result = clearAllFavorites();
      expect(result).toEqual([]);
    });
  });

  describe('loadFavorites', () => {
    it('localStorage 无数据时应返回空数组', () => {
      resetLocalStorageMock(globalMockStorage);
      const result = loadFavorites();
      expect(result).toEqual([]);
    });

    it('localStorage 有数据时应正确加载', () => {
      const entry = createMockFavoriteEntry(mockVerse1);
      globalMockStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify([entry])
      );

      const result = loadFavorites();
      expect(result).toHaveLength(1);
      expect(result[0].verse.id).toBe('verse-001');
    });

    it('无效数据应返回空数组', () => {
      globalMockStorage.setItem(FAVORITES_STORAGE_KEY, 'invalid json');
      const result = loadFavorites();
      expect(result).toEqual([]);
    });

    it('非数组数据应返回空数组', () => {
      globalMockStorage.setItem(FAVORITES_STORAGE_KEY, '{}');
      const result = loadFavorites();
      expect(result).toEqual([]);
    });

    it('应过滤掉无效的收藏条目', () => {
      const validEntry = createMockFavoriteEntry(mockVerse1);
      const invalidEntry = { id: 'invalid', favoritedAt: Date.now() };
      globalMockStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify([validEntry, invalidEntry])
      );

      const result = loadFavorites();
      expect(result).toHaveLength(1);
      expect(result[0].verse.id).toBe('verse-001');
    });
  });

  describe('isVerseFavorited', () => {
    it('已收藏的偈语应返回 true', () => {
      const entry = createMockFavoriteEntry(mockVerse1);
      const favorites: FavoriteEntry[] = [entry];

      expect(isVerseFavorited('verse-001', favorites)).toBe(true);
    });

    it('未收藏的偈语应返回 false', () => {
      const entry = createMockFavoriteEntry(mockVerse1);
      const favorites: FavoriteEntry[] = [entry];

      expect(isVerseFavorited('verse-002', favorites)).toBe(false);
    });

    it('空收藏列表应返回 false', () => {
      expect(isVerseFavorited('verse-001', [])).toBe(false);
    });
  });

  describe('removeFavoriteById', () => {
    it('应按 id 移除收藏', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const entry2 = createMockFavoriteEntry(mockVerse2, { id: 'fav-2' });
      const initialFavorites: FavoriteEntry[] = [entry1, entry2];

      const result = removeFavoriteById('fav-1', initialFavorites);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('fav-2');
    });
  });

  describe('removeFavoriteByVerseId', () => {
    it('应按 verseId 移除收藏', () => {
      const entry1 = createMockFavoriteEntry(mockVerse1, { id: 'fav-1' });
      const entry2 = createMockFavoriteEntry(mockVerse2, { id: 'fav-2' });
      const initialFavorites: FavoriteEntry[] = [entry1, entry2];

      const result = removeFavoriteByVerseId('verse-001', initialFavorites);

      expect(result).toHaveLength(1);
      expect(result[0].verse.id).toBe('verse-002');
    });
  });
});

describe('收藏模块 - Store 状态同步', () => {
  let mockVerse1: Verse;
  let mockVerse2: Verse;
  let mockVerse3: Verse;
  let useAppStore: any;

  beforeEach(async () => {
    resetLocalStorageMock(globalMockStorage);
    globalMockStorage.setItem(STORAGE_KEY, JSON.stringify(getDefaultUserPractice()));
    globalMockStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([]));
    globalMockStorage.setItem(FONT_SIZE_STORAGE_KEY, 'medium');

    mockVerse1 = createMockVerse({ id: 'verse-001' });
    mockVerse2 = createMockVerse({ id: 'verse-002' });
    mockVerse3 = createMockVerse({ id: 'verse-003' });

    const storeModule = await import('@/store/useAppStore');
    useAppStore = storeModule.useAppStore;

    useAppStore.setState({
      favorites: [],
    });
  });

  afterEach(() => {
    if (useAppStore) {
      useAppStore.setState({});
    }
  });

  describe('toggleFavorite', () => {
    it('添加收藏后 store 中 favorites 状态应同步更新', () => {
      expect(useAppStore.getState().favorites).toHaveLength(0);

      const added = useAppStore.getState().toggleFavorite(mockVerse1);

      expect(added).toBe(true);
      expect(useAppStore.getState().favorites).toHaveLength(1);
      expect(useAppStore.getState().favorites[0].verse.id).toBe('verse-001');

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(1);
    });

    it('取消收藏后 store 中 favorites 状态应同步更新', () => {
      useAppStore.getState().toggleFavorite(mockVerse1);
      expect(useAppStore.getState().favorites).toHaveLength(1);

      const added = useAppStore.getState().toggleFavorite(mockVerse1);

      expect(added).toBe(false);
      expect(useAppStore.getState().favorites).toHaveLength(0);

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(0);
    });

    it('isFavorited 应与 store 状态一致', () => {
      expect(useAppStore.getState().isFavorited('verse-001')).toBe(false);

      useAppStore.getState().toggleFavorite(mockVerse1);

      expect(useAppStore.getState().isFavorited('verse-001')).toBe(true);
    });
  });

  describe('batchUnfavorite', () => {
    it('批量取消收藏后 store 状态应同步', () => {
      useAppStore.getState().toggleFavorite(mockVerse1);
      useAppStore.getState().toggleFavorite(mockVerse2);
      useAppStore.getState().toggleFavorite(mockVerse3);

      expect(useAppStore.getState().favorites).toHaveLength(3);

      const idsToRemove = useAppStore.getState().favorites
        .filter((f: any) => f.verse.id !== 'verse-002')
        .map((f: any) => f.id);

      useAppStore.getState().batchUnfavorite(idsToRemove);

      expect(useAppStore.getState().favorites).toHaveLength(1);
      expect(useAppStore.getState().favorites[0].verse.id).toBe('verse-002');

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(1);
      expect(saved[0].verse.id).toBe('verse-002');
    });
  });

  describe('clearFavorites', () => {
    it('清空收藏后 store 状态应同步', () => {
      useAppStore.getState().toggleFavorite(mockVerse1);
      useAppStore.getState().toggleFavorite(mockVerse2);
      expect(useAppStore.getState().favorites).toHaveLength(2);

      useAppStore.getState().clearFavorites();

      expect(useAppStore.getState().favorites).toHaveLength(0);

      const saved = JSON.parse(
        globalMockStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'
      );
      expect(saved).toHaveLength(0);
    });
  });

  describe('removeFavorite', () => {
    it('按 id 移除收藏后 store 状态应同步', () => {
      useAppStore.getState().toggleFavorite(mockVerse1);
      useAppStore.getState().toggleFavorite(mockVerse2);

      const fav1 = useAppStore.getState().favorites.find((f: any) => f.verse.id === 'verse-001')!;

      useAppStore.getState().removeFavorite(fav1.id);

      expect(useAppStore.getState().favorites).toHaveLength(1);
      expect(useAppStore.getState().favorites[0].verse.id).toBe('verse-002');
    });
  });
});
