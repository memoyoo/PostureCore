import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

export const zustandStorage: StateStorage = {
  getItem: async (name: string) => {
    const val = await AsyncStorage.getItem(name);
    return val ?? null;
  },
  setItem: async (name: string, value: string) => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string) => {
    await AsyncStorage.removeItem(name);
  },
};

export const createMigratingZustandStorage = (
  currentKey: string,
  legacyKey: string
): StateStorage => ({
  getItem: async (name: string) => {
    const current = await AsyncStorage.getItem(name);
    if (current !== null) return current;

    if (name !== currentKey) return null;

    const legacy = await AsyncStorage.getItem(legacyKey);
    if (legacy === null) return null;

    await AsyncStorage.setItem(currentKey, legacy);
    await AsyncStorage.removeItem(legacyKey);
    return legacy;
  },
  setItem: async (name: string, value: string) => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string) => {
    await AsyncStorage.removeItem(name);
    if (name === currentKey) {
      await AsyncStorage.removeItem(legacyKey);
    }
  },
});
