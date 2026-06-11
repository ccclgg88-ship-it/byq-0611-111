export function createLocalStorageMock(): Storage {
  let store: Record<string, string> = {};

  return {
    get length() {
      return Object.keys(store).length;
    },
    clear: () => {
      store = {};
    },
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = String(value);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
  };
}

export function setupLocalStorageMock(): {
  mockStorage: Storage;
  restore: () => void;
} {
  const originalLocalStorage = global.localStorage;
  const mockStorage = createLocalStorageMock();
  Object.defineProperty(global, 'localStorage', {
    value: mockStorage,
    writable: true,
    configurable: true,
  });
  return {
    mockStorage,
    restore: () => {
      Object.defineProperty(global, 'localStorage', {
        value: originalLocalStorage,
        writable: true,
        configurable: true,
      });
    },
  };
}

export function resetLocalStorageMock(mockStorage: Storage): void {
  mockStorage.clear();
}
