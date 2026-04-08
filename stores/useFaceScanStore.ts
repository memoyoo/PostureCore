import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMigratingZustandStorage } from '@/utils/storage';
import type { FaceScanArea } from '@/data/techniques';

const FACE_SCAN_STORE_KEY = 'primeform-facescan';
const LEGACY_FACE_SCAN_STORE_KEY = 'posturecore-facescan';

export interface FaceScanScores {
  symmetry: number;       // 0-100
  forwardGrowth: number;  // 0-100
  jawDefinition: number;  // 0-100
  facialThirds: {
    upper: number;  // ratio (ideal ~0.33)
    middle: number;
    lower: number;
  };
  overallScore: number;   // 0-100
  potentialScore: number; // 0-100
}

export type FaceScanAnalysisMode = 'live' | 'estimate';
export type FaceScanSeverity = 'low' | 'medium' | 'high';

export interface FaceScanPriority {
  area: FaceScanArea;
  label: string;
  severity: FaceScanSeverity;
  why: string;
  startHere: string;
}

export interface FaceScanMetric {
  id: 'symmetry' | 'forward_growth' | 'jaw_definition' | 'facial_thirds';
  label: string;
  score: number;
  note: string;
}

export interface FaceScanActionItem {
  title: string;
  action: string;
  rationale: string;
}

export interface FaceScanRoadmapPhase {
  title: string;
  focus: string;
  expectation: string;
}

export interface FaceScanBlueprint {
  confidence: number;
  primaryLever: string;
  priorities: FaceScanPriority[];
  metrics: FaceScanMetric[];
  actionMap: {
    morning: FaceScanActionItem[];
    evening: FaceScanActionItem[];
    passive: FaceScanActionItem[];
  };
  roadmap90: FaceScanRoadmapPhase[];
  precisionChecklist: string[];
}

export interface FaceScanResult {
  id: string;
  date: string;
  scores: FaceScanScores;
  areas: FaceScanArea[];
  analysisMode?: FaceScanAnalysisMode;
  blueprint?: FaceScanBlueprint;
}

interface FaceScanState {
  scans: FaceScanResult[];
  latestScan: FaceScanResult | null;

  addScan: (result: FaceScanResult) => void;
  getAreas: () => FaceScanArea[];
  clearScans: () => void;
}

export const useFaceScanStore = create<FaceScanState>()(
  persist(
    (set, get) => ({
      scans: [],
      latestScan: null,

      addScan: (result) =>
        set((state) => {
          const normalized: FaceScanResult = {
            ...result,
            analysisMode: result.analysisMode ?? 'live',
          };

          return {
            scans: [...state.scans, normalized],
            latestScan: normalized,
          };
        }),

      getAreas: () => get().latestScan?.areas ?? [],

      clearScans: () => set({ scans: [], latestScan: null }),
    }),
    {
      name: FACE_SCAN_STORE_KEY,
      storage: createJSONStorage(() =>
        createMigratingZustandStorage(FACE_SCAN_STORE_KEY, LEGACY_FACE_SCAN_STORE_KEY)
      ),
    }
  )
);
