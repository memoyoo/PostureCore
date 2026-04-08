import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMigratingZustandStorage } from '@/utils/storage';
import { getToday } from '@/utils/dates';

const MS_PER_DAY = 86400000;
const PROGRESS_STORE_KEY = 'primeform-progress';
const LEGACY_PROGRESS_STORE_KEY = 'posturecore-progress';

interface PhotoEntry {
  uri: string;
  date: string;
  label?: string;
}

interface ProgressState {
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  photos: PhotoEntry[];

  recordCompletion: (date: string, pct: number) => void;
  addPhoto: (uri: string, label?: string) => void;
  removePhoto: (uri: string) => void;
  getStreak: () => number;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      photos: [],

      recordCompletion: (date, pct) => {
        if (pct < 1) return;
        const { lastCompletedDate, streak, bestStreak } = get();

        let newStreak = 1;
        if (lastCompletedDate) {
          const last = new Date(lastCompletedDate + 'T00:00:00');
          const curr = new Date(date + 'T00:00:00');
          const diffDays = Math.floor((curr.getTime() - last.getTime()) / MS_PER_DAY);
          if (diffDays === 1) newStreak = streak + 1;
          else if (diffDays === 0) newStreak = streak;
        }

        set({
          streak: newStreak,
          bestStreak: Math.max(bestStreak, newStreak),
          lastCompletedDate: date,
        });
      },

      addPhoto: (uri, label) => {
        set((state) => ({
          photos: state.photos.some((photo) => photo.uri === uri)
            ? state.photos
            : [{ uri, date: getToday(), label }, ...state.photos],
        }));
      },

      removePhoto: (uri) => {
        set((state) => ({
          photos: state.photos.filter((p) => p.uri !== uri),
        }));
      },

      getStreak: () => get().streak,
    }),
    {
      name: PROGRESS_STORE_KEY,
      storage: createJSONStorage(() =>
        createMigratingZustandStorage(PROGRESS_STORE_KEY, LEGACY_PROGRESS_STORE_KEY)
      ),
    }
  )
);
