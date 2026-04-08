import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMigratingZustandStorage } from '@/utils/storage';
import { getDaysSinceDate, getToday } from '@/utils/dates';
import { techniques, tierUnlockDays, Technique } from '@/data/techniques';

const PROTOCOL_STORE_KEY = 'primeform-protocol';
const LEGACY_PROTOCOL_STORE_KEY = 'posturecore-protocol';

interface DayLog {
  morning: Record<string, boolean>;
  evening: Record<string, boolean>;
}

interface ProtocolState {
  days: Record<string, DayLog>;
  firstUseDate: string | null;
  dayTiers: Record<string, number>;
  dayProtocolIds: Record<string, string[]>;

  toggleTechnique: (slot: 'morning' | 'evening', techId: string) => void;
  setDayProtocol: (date: string, techIds: string[]) => void;
  getTodayLog: () => DayLog;
  getCompletionForDay: (date: string) => number;
  getUnlockedTechniques: () => Technique[];
  getUnlockedTechniquesForDay: (date: string) => Technique[];
  getDaysUsed: () => number;
  getDaysUsedOnDate: (date: string) => number;
}

const createEmptyDay = (): DayLog => ({ morning: {}, evening: {} });

const MS_PER_DAY = 86400000;

const techniqueById = new Map<string, Technique>(
  techniques.map((technique) => [technique.id, technique])
);

const getTechniquesByIds = (ids: string[]): Technique[] =>
  ids
    .map((id) => techniqueById.get(id))
    .filter((technique): technique is Technique => technique !== undefined);

const unlockedByDaysCache = new Map<number, Technique[]>();

const getUnlockedByDays = (daysUsed: number): Technique[] => {
  const cached = unlockedByDaysCache.get(daysUsed);
  if (cached) return cached;

  const unlocked = techniques.filter((technique) => daysUsed >= tierUnlockDays[technique.tier]);
  unlockedByDaysCache.set(daysUsed, unlocked);
  return unlocked;
};

const areSameIdList = (left: string[] | undefined, right: string[]): boolean => {
  if (!left) return false;
  if (left.length !== right.length) return false;
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) return false;
  }
  return true;
};

export const useProtocolStore = create<ProtocolState>()(
  persist(
    (set, get) => ({
      days: {},
      firstUseDate: null,
      dayTiers: {},
      dayProtocolIds: {},

      toggleTechnique: (slot, techId) => {
        const today = getToday();
        const daysUsed = get().getDaysUsed();
        set((state) => {
          const dayLog = state.days[today] ?? createEmptyDay();
          const current = dayLog[slot][techId] ?? false;
          return {
            firstUseDate: state.firstUseDate ?? today,
            days: {
              ...state.days,
              [today]: {
                ...dayLog,
                [slot]: { ...dayLog[slot], [techId]: !current },
              },
            },
            // Store the days used on this date for accurate historical calculations
            dayTiers: {
              ...state.dayTiers,
              [today]: daysUsed,
            },
          };
        });
      },

      setDayProtocol: (date, techIds) => {
        set((state) => {
          const existing = state.dayProtocolIds[date];
          if (areSameIdList(existing, techIds)) return state;

          return {
            dayProtocolIds: {
              ...state.dayProtocolIds,
              [date]: techIds,
            },
          };
        });
      },

      getTodayLog: () => {
        const today = getToday();
        return get().days[today] ?? createEmptyDay();
      },

      getCompletionForDay: (date: string) => {
        const dayLog = get().days[date];
        if (!dayLog) return 0;
        const dayProtocolIds = get().dayProtocolIds[date] ?? [];
        const protocolTechs =
          dayProtocolIds.length > 0 ? getTechniquesByIds(dayProtocolIds) : get().getUnlockedTechniquesForDay(date);

        const morningTechs = protocolTechs.filter(
          (t) => t.routineSlot === 'morning' || t.routineSlot === 'both'
        );
        const eveningTechs = protocolTechs.filter(
          (t) => t.routineSlot === 'evening' || t.routineSlot === 'both'
        );
        const total = morningTechs.length + eveningTechs.length;
        if (total === 0) return 0;
        const morningDone = morningTechs.filter((t) => dayLog.morning[t.id]).length;
        const eveningDone = eveningTechs.filter((t) => dayLog.evening[t.id]).length;
        return (morningDone + eveningDone) / total;
      },

      getUnlockedTechniques: () => {
        const daysUsed = get().getDaysUsed();
        return getUnlockedByDays(daysUsed);
      },

      getUnlockedTechniquesForDay: (date: string) => {
        const daysUsed = get().getDaysUsedOnDate(date);
        return getUnlockedByDays(daysUsed);
      },

      getDaysUsed: () => {
        const { firstUseDate } = get();
        if (!firstUseDate) return 0;
        return Math.max(0, getDaysSinceDate(firstUseDate));
      },

      getDaysUsedOnDate: (date: string) => {
        // If we have stored the tier for this date, use it
        const stored = get().dayTiers[date];
        if (stored !== undefined) return stored;

        // Otherwise calculate it based on firstUseDate
        const { firstUseDate } = get();
        if (!firstUseDate) return 0;
        const start = new Date(firstUseDate + 'T00:00:00');
        const target = new Date(date + 'T00:00:00');
        return Math.max(0, Math.floor((target.getTime() - start.getTime()) / MS_PER_DAY));
      },
    }),
    {
      name: PROTOCOL_STORE_KEY,
      storage: createJSONStorage(() =>
        createMigratingZustandStorage(PROTOCOL_STORE_KEY, LEGACY_PROTOCOL_STORE_KEY)
      ),
    }
  )
);
