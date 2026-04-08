import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMigratingZustandStorage } from '@/utils/storage';
import { CompositionPresetId, defaultCompositionPresetId } from '@/data/composition-presets';
import type { FaceScanArea } from '@/data/techniques';

const SETTINGS_STORE_KEY = 'primeform-settings';
const LEGACY_SETTINGS_STORE_KEY = 'posturecore-settings';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type ProfileTimeline =
  | 'event_1_3'
  | 'event_3_6'
  | 'event_6_plus'
  | 'prefer_not';

export type ProfileLifestyle =
  | 'desk'
  | 'mixed'
  | 'active'
  | 'prefer_not';

export type ProfileRoutineStyle =
  | 'micro'
  | 'structured'
  | 'intense'
  | 'prefer_not';

export type ProfilePriorityBias =
  | 'fast_wins'
  | 'sustainable'
  | 'balanced'
  | 'prefer_not';

export type ProfileConstraint =
  | 'tmj_sensitivity'
  | 'braces_or_aligners'
  | 'neck_pain'
  | 'skin_sensitivity'
  | 'none'
  | 'prefer_not';

export interface PersonalizationProfile {
  timeline: ProfileTimeline;
  lifestyle: ProfileLifestyle;
  routineStyle: ProfileRoutineStyle;
  priorityBias: ProfilePriorityBias;
  constraints: ProfileConstraint[];
}

export const defaultPersonalizationProfile: PersonalizationProfile = {
  timeline: 'prefer_not',
  lifestyle: 'prefer_not',
  routineStyle: 'prefer_not',
  priorityBias: 'prefer_not',
  constraints: ['prefer_not'],
};

const normalizeConstraints = (constraints: ProfileConstraint[] | undefined): ProfileConstraint[] => {
  if (!constraints || constraints.length === 0) return ['prefer_not'];

  const unique = Array.from(new Set(constraints));
  if (unique.includes('none')) return ['none'];
  if (unique.includes('prefer_not')) return ['prefer_not'];
  return unique;
};

const normalizeProfile = (
  profile: Partial<PersonalizationProfile> | undefined
): PersonalizationProfile => ({
  timeline: profile?.timeline ?? defaultPersonalizationProfile.timeline,
  lifestyle: profile?.lifestyle ?? defaultPersonalizationProfile.lifestyle,
  routineStyle: profile?.routineStyle ?? defaultPersonalizationProfile.routineStyle,
  priorityBias: profile?.priorityBias ?? defaultPersonalizationProfile.priorityBias,
  constraints: normalizeConstraints(profile?.constraints),
});

interface SettingsState {
  hasCompletedOnboarding: boolean;
  goals: string[];
  dailyTimeMinutes: number;
  experienceLevel: ExperienceLevel;
  profile: PersonalizationProfile;
  compositionPresetId: CompositionPresetId;
  faceScanCompleted: boolean;
  faceScanAreas: FaceScanArea[];

  morningReminderTime: { hour: number; minute: number };
  eveningReminderTime: { hour: number; minute: number };
  chewingReminderTime: { hour: number; minute: number };
  morningReminderEnabled: boolean;
  eveningReminderEnabled: boolean;
  chewingReminderEnabled: boolean;
  postureChecksEnabled: boolean;
  postureChecksPerDay: number;

  sleepTime: { hour: number; minute: number };
  wakeTime: { hour: number; minute: number };
  lightReminderEnabled: boolean;
  blueLightAlertEnabled: boolean;

  completeOnboarding: (
    goals: string[],
    dailyTimeMinutes: number,
    experienceLevel: ExperienceLevel,
    profile: PersonalizationProfile,
    faceScanAreas?: FaceScanArea[]
  ) => void;
  setProfile: (profile: PersonalizationProfile) => void;
  patchProfile: (profile: Partial<PersonalizationProfile>) => void;
  setCompositionPresetId: (presetId: CompositionPresetId) => void;
  setFaceScanData: (areas: FaceScanArea[]) => void;
  clearFaceScanData: () => void;
  setMorningReminder: (hour: number, minute: number) => void;
  setEveningReminder: (hour: number, minute: number) => void;
  setChewingReminder: (hour: number, minute: number) => void;
  setSleepTime: (hour: number, minute: number) => void;
  setWakeTime: (hour: number, minute: number) => void;
  toggleSetting: (key: ToggleKey) => void;
}

type ToggleKey =
  | 'morningReminderEnabled'
  | 'eveningReminderEnabled'
  | 'chewingReminderEnabled'
  | 'postureChecksEnabled'
  | 'lightReminderEnabled'
  | 'blueLightAlertEnabled';

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      goals: [],
      dailyTimeMinutes: 15,
      experienceLevel: 'beginner' as ExperienceLevel,
      profile: defaultPersonalizationProfile,
      compositionPresetId: defaultCompositionPresetId,
      faceScanCompleted: false,
      faceScanAreas: [] as FaceScanArea[],

      morningReminderTime: { hour: 7, minute: 0 },
      eveningReminderTime: { hour: 21, minute: 0 },
      chewingReminderTime: { hour: 12, minute: 0 },
      morningReminderEnabled: true,
      eveningReminderEnabled: true,
      chewingReminderEnabled: true,
      postureChecksEnabled: true,
      postureChecksPerDay: 5,

      sleepTime: { hour: 23, minute: 0 },
      wakeTime: { hour: 7, minute: 0 },
      lightReminderEnabled: true,
      blueLightAlertEnabled: true,

      completeOnboarding: (goals, dailyTimeMinutes, experienceLevel, profile, faceScanAreas) =>
        set({
          hasCompletedOnboarding: true,
          goals,
          dailyTimeMinutes,
          experienceLevel,
          profile: normalizeProfile(profile),
          ...(faceScanAreas ? { faceScanCompleted: true, faceScanAreas } : {}),
        }),
      setProfile: (profile) =>
        set({ profile: normalizeProfile(profile) }),
      patchProfile: (profile) =>
        set((state) => ({ profile: normalizeProfile({ ...state.profile, ...profile }) })),
      setCompositionPresetId: (compositionPresetId) =>
        set({ compositionPresetId }),
      setFaceScanData: (faceScanAreas) =>
        set({ faceScanCompleted: true, faceScanAreas }),
      clearFaceScanData: () =>
        set({ faceScanCompleted: false, faceScanAreas: [] }),
      setMorningReminder: (hour, minute) =>
        set({ morningReminderTime: { hour, minute } }),
      setEveningReminder: (hour, minute) =>
        set({ eveningReminderTime: { hour, minute } }),
      setChewingReminder: (hour, minute) =>
        set({ chewingReminderTime: { hour, minute } }),
      setSleepTime: (hour, minute) =>
        set({ sleepTime: { hour, minute } }),
      setWakeTime: (hour, minute) =>
        set({ wakeTime: { hour, minute } }),
      toggleSetting: (key) =>
        set((state) => ({ [key]: !state[key] })),
    }),
    {
      name: SETTINGS_STORE_KEY,
      storage: createJSONStorage(() =>
        createMigratingZustandStorage(SETTINGS_STORE_KEY, LEGACY_SETTINGS_STORE_KEY)
      ),
    }
  )
);
