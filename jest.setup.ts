/// <reference types="jest" />
/* Mocks for native modules at the test boundary. */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
    setItemAsync: jest.fn(async (k: string, v: string) => void store.set(k, v)),
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    deleteItemAsync: jest.fn(async (k: string) => void store.delete(k)),
    __store: store,
  };
});

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
}));

jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///doc/' },
  Directory: jest.fn().mockImplementation(() => ({ exists: true, create: jest.fn(), uri: 'file:///doc/notes/' })),
  File: jest.fn().mockImplementation((uri: string) => ({ uri, exists: false, delete: jest.fn(), copy: jest.fn() })),
}));
