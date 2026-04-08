import type {
  FaceScanAnalysisMode,
  FaceScanBlueprint,
  FaceScanMetric,
  FaceScanPriority,
  FaceScanResult,
  FaceScanScores,
  FaceScanSeverity,
} from '@/stores/useFaceScanStore';
import type { FaceScanArea } from '@/data/techniques';

const AREA_CONTENT: Record<
  FaceScanArea,
  {
    label: string;
    metric: keyof Pick<FaceScanScores, 'symmetry' | 'forwardGrowth' | 'jawDefinition'> | 'facialThirds';
    why: string;
    startHere: string;
    severityBias: number;
  }
> = {
  asymmetry: {
    label: 'Facial Asymmetry',
    metric: 'symmetry',
    why: 'Symmetry shifts visual balance and is usually trainable with consistent bilateral habits.',
    startHere: 'Prioritize bilateral chewing, sleep-position rotation, and neutral tongue posture daily.',
    severityBias: 12,
  },
  recessed_maxilla: {
    label: 'Midface Projection',
    metric: 'forwardGrowth',
    why: 'Forward support influences profile harmony and lower-face loading patterns.',
    startHere: 'Start with tongue posture consistency and suction hold practice before higher-intensity drills.',
    severityBias: 14,
  },
  weak_jawline: {
    label: 'Jawline Definition',
    metric: 'jawDefinition',
    why: 'Jaw-neck contrast improves when neck support and oral mechanics are trained together.',
    startHere: 'Build base volume with gentle hyoid and deep-neck-flexor work 5-6 days per week.',
    severityBias: 12,
  },
  forward_head: {
    label: 'Head Posture',
    metric: 'symmetry',
    why: 'Forward-head habits reduce visual jaw support and can weaken breathing mechanics.',
    startHere: 'Use chin tucks, posture resets, and mealtime alignment as non-negotiables.',
    severityBias: 10,
  },
  narrow_palate: {
    label: 'Palatal Support',
    metric: 'forwardGrowth',
    why: 'Palatal support affects tongue posture stability and long-term oral mechanics.',
    startHere: 'Use tongue-chewing and ballooning only after stable daily tongue posture is automatic.',
    severityBias: 11,
  },
  poor_skin: {
    label: 'Skin Quality',
    metric: 'facialThirds',
    why: 'Skin texture and tone can hide or reveal structural progress.',
    startHere: 'Lock a basic cleanser-moisturizer-SPF routine and avoid frequent product switching.',
    severityBias: 9,
  },
  facial_bloat: {
    label: 'Facial Bloat',
    metric: 'facialThirds',
    why: 'Inflammation and fluid retention can blur structure even with good habits.',
    startHere: 'Tighten sodium consistency, hydration, and sleep timing for 14 straight days.',
    severityBias: 10,
  },
  weak_hyoid: {
    label: 'Hyoid Support',
    metric: 'jawDefinition',
    why: 'Hyoid support influences the submental line and jaw-neck transition.',
    startHere: 'Progress shaker and CTAR slowly with strict form and recovery spacing.',
    severityBias: 13,
  },
  uneven_thirds: {
    label: 'Facial Proportions',
    metric: 'facialThirds',
    why: 'Thirds balance affects perceived proportional harmony across the profile.',
    startHere: 'Combine posture, breathing, and oral-rest-position drills before advanced loading work.',
    severityBias: 11,
  },
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const thirdsScore = (scores: FaceScanScores): number => {
  const ideal = 1 / 3;
  const deviation =
    Math.abs(scores.facialThirds.upper - ideal) +
    Math.abs(scores.facialThirds.middle - ideal) +
    Math.abs(scores.facialThirds.lower - ideal);
  return clamp(Math.round(100 - deviation * 200), 30, 100);
};

const scoreForArea = (area: FaceScanArea, scores: FaceScanScores): number => {
  const metric = AREA_CONTENT[area].metric;
  if (metric === 'symmetry') return scores.symmetry;
  if (metric === 'forwardGrowth') return scores.forwardGrowth;
  if (metric === 'jawDefinition') return scores.jawDefinition;
  return thirdsScore(scores);
};

const severityFromNeed = (need: number): FaceScanSeverity => {
  if (need >= 38) return 'high';
  if (need >= 24) return 'medium';
  return 'low';
};

const metricNote = (score: number): string => {
  if (score >= 80) return 'Strong baseline signal';
  if (score >= 65) return 'Solid base with room to optimize';
  if (score >= 50) return 'Trainable area with high upside';
  return 'Priority zone for early attention';
};

const buildPriorities = (areas: FaceScanArea[], scores: FaceScanScores): FaceScanPriority[] => {
  const ranked = areas
    .map((area) => {
      const base = scoreForArea(area, scores);
      const need = clamp((100 - base) + AREA_CONTENT[area].severityBias, 0, 100);

      return {
        area,
        need,
        label: AREA_CONTENT[area].label,
        severity: severityFromNeed(need),
        why: AREA_CONTENT[area].why,
        startHere: AREA_CONTENT[area].startHere,
      } satisfies FaceScanPriority & { need: number };
    })
    .sort((left, right) => right.need - left.need)
    .slice(0, 5);

  return ranked.map(({ need: _need, ...priority }) => priority);
};

const buildMetrics = (scores: FaceScanScores): FaceScanMetric[] => {
  const thirds = thirdsScore(scores);

  return [
    {
      id: 'symmetry',
      label: 'Symmetry',
      score: scores.symmetry,
      note: metricNote(scores.symmetry),
    },
    {
      id: 'forward_growth',
      label: 'Forward Growth',
      score: scores.forwardGrowth,
      note: metricNote(scores.forwardGrowth),
    },
    {
      id: 'jaw_definition',
      label: 'Jaw Definition',
      score: scores.jawDefinition,
      note: metricNote(scores.jawDefinition),
    },
    {
      id: 'facial_thirds',
      label: 'Facial Thirds',
      score: thirds,
      note: metricNote(thirds),
    },
  ];
};

const buildChecklist = (mode: FaceScanAnalysisMode): string[] => [
  'Keep oral rest posture stable: lips sealed, nasal breathing, tongue on palate.',
  'Keep chewing bilateral and progressive to avoid overload asymmetry.',
  'Protect sleep quality and schedule consistency to reduce bloat/noise.',
  'Track weekly photos under matched lighting for reliable trend detection.',
  mode === 'estimate'
    ? 'Estimate mode active: retake a live scan later for tighter signal confidence.'
    : 'Live scan captured: refresh every 3-4 weeks to monitor trend direction.',
];

export function createFaceScanBlueprint(
  scores: FaceScanScores,
  areas: FaceScanArea[],
  analysisMode: FaceScanAnalysisMode
): FaceScanBlueprint {
  const priorities = buildPriorities(areas, scores);
  const top = priorities[0];

  return {
    confidence: analysisMode === 'live' ? 84 : 66,
    primaryLever: top?.label ?? 'Posture and breathing consistency',
    priorities,
    metrics: buildMetrics(scores),
    actionMap: {
      morning: [
        {
          title: 'Alignment Primer',
          action: '2-4 minutes of chin tuck + deep neck flexor activation.',
          rationale: 'Improves baseline head position before daily load accumulates.',
        },
        {
          title: 'Nasal Pattern Check',
          action: '3 minutes of quiet nasal breathing with lip seal.',
          rationale: 'Stabilizes oral rest posture and reduces compensatory tension.',
        },
      ],
      evening: [
        {
          title: 'Recovery Reset',
          action: '5 minutes of low-intensity mobility and jaw recovery work.',
          rationale: 'Preserves progress by reducing end-of-day tension and asym load.',
        },
        {
          title: 'Skin and Inflammation Control',
          action: 'Lock simple routine and keep sodium/sleep timing consistent.',
          rationale: 'Keeps short-term noise from masking structural changes.',
        },
      ],
      passive: [
        {
          title: 'Mealtime Mechanics',
          action: 'Stay tall and chew bilaterally during meals.',
          rationale: 'Turns unavoidable daily reps into structural leverage.',
        },
        {
          title: 'Posture Triggers',
          action: 'Use 3-5 posture check-ins during desk blocks.',
          rationale: 'Frequent low-effort corrections outperform occasional hard sessions.',
        },
      ],
    },
    roadmap90: [
      {
        title: 'Weeks 1-2: Calibration',
        focus: 'Form quality, consistency, and baseline habit lock-in.',
        expectation: 'Subtle changes; focus on execution quality over intensity.',
      },
      {
        title: 'Weeks 3-6: Visible Momentum',
        focus: 'Volume consistency and targeted priority work.',
        expectation: 'Early definition and posture shifts become more noticeable.',
      },
      {
        title: 'Weeks 7-12: Structural Refinement',
        focus: 'Progressive overload where safe + strict recovery discipline.',
        expectation: 'Clear trend improvements in profile harmony and jaw-neck contrast.',
      },
    ],
    precisionChecklist: buildChecklist(analysisMode),
  };
}

export function getOrCreateBlueprint(scan: FaceScanResult): FaceScanBlueprint {
  if (scan.blueprint) return scan.blueprint;

  return createFaceScanBlueprint(
    scan.scores,
    scan.areas,
    scan.analysisMode ?? 'live'
  );
}
