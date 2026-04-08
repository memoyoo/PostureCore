import { Technique, FaceScanArea } from '@/data/techniques';
import {
  ExperienceLevel,
  PersonalizationProfile,
  defaultPersonalizationProfile,
} from '@/stores/useSettingsStore';
import { CategoryId } from '@/data/categories';
import { composeTechniques } from '@/data/packs';
import { defaultCompositionPresetId, getCompositionPreset } from '@/data/composition-presets';

const ALL_CATEGORIES: CategoryId[] = [
  'jaw_oral',
  'hyoid_neck',
  'teeth',
  'posture',
  'height',
  'stretching',
  'breathwork',
  'sleep',
  'lymphatic',
  'circadian',
  'skincare',
  'body_comp',
  'hair_grooming',
  'supplements',
  'mental',
];

const GOAL_CATEGORIES: Record<string, CategoryId[]> = {
  jawline: ['jaw_oral', 'hyoid_neck', 'teeth'],
  posture: ['posture', 'height', 'stretching'],
  breathing: ['breathwork', 'sleep'],
  lymphatic: ['lymphatic', 'circadian'],
  skincare: ['skincare'],
  body_comp: ['body_comp', 'supplements'],
  hair: ['hair_grooming'],
  sleep: ['sleep', 'circadian'],
  confidence: ['mental'],
  all: ALL_CATEGORIES,
};

const SCAN_AREA_TECHNIQUES: Record<FaceScanArea, string[]> = {
  asymmetry: ['bilateral_chewing', 'sleep_position', 'tongue_posture'],
  recessed_maxilla: ['tongue_posture', 'thumbpulling', 'tongue_ballooning', 'suction_hold_training'],
  weak_jawline: ['shaker_exercise', 'ctar', 'submandibular_push', 'neck_curl'],
  forward_head: ['mckenzie_chin_tuck', 'deep_neck_flexor', 'scm_stretch', 'apt_correction'],
  narrow_palate: ['tongue_chewing', 'tongue_ballooning', 'intraoral_face_pull'],
  poor_skin: ['basic_skincare_routine', 'sun_protection', 'vitamin_c_serum'],
  facial_bloat: ['facial_bloat_reduction', 'cold_exposure', 'water_intake'],
  weak_hyoid: ['shaker_exercise', 'ctar', 'jawning', 'submandibular_push'],
  uneven_thirds: ['tongue_posture', 'bilateral_chewing', 'jaw_tmj_stretch'],
};

const SCAN_AREA_CATEGORIES: Record<FaceScanArea, CategoryId[]> = {
  asymmetry: ['jaw_oral'],
  recessed_maxilla: ['jaw_oral'],
  weak_jawline: ['hyoid_neck', 'jaw_oral'],
  forward_head: ['posture', 'hyoid_neck'],
  narrow_palate: ['jaw_oral'],
  poor_skin: ['skincare'],
  facial_bloat: ['body_comp'],
  weak_hyoid: ['hyoid_neck'],
  uneven_thirds: ['jaw_oral', 'posture'],
};

const TECHNIQUE_COUNTS: Record<number, number> = {
  5: 4,
  15: 8,
  30: 14,
};

const FOUNDATION_IDS = [
  'tongue_posture',
  'nasal_breathing',
  'lip_seal_training',
  'mckenzie_chin_tuck',
  'back_breathing',
  'suction_hold_training',
  'cheesy_smile_swallow',
  'apt_correction',
  'dead_hang',
  'cat_cow',
  'mouth_taping',
  'tongue_tie_check',
  'foot_posture',
  'mealtime_posture',
  'basic_skincare_routine',
  'sun_protection',
  'body_fat_assessment',
  'water_intake',
  'sleep_hygiene',
  'oral_hygiene',
  'eye_contact_training',
];

const INTERMEDIATE_IDS = [
  'bilateral_chewing',
  'progressive_chewing',
  'tongue_chewing',
  'buteyko_breathing',
  'shaker_exercise',
  'ctar',
  'deep_neck_flexor',
  'jaw_opening_isometric',
  'hrv_breathing',
  'thoracic_extension',
  'wall_angels',
  'breath_of_fire',
  'kechari_mudra',
  'tmj_prevention',
  'swallow_awareness',
  'myofunctional_therapy',
  'tretinoin_protocol',
  'acne_protocol',
  'caloric_deficit',
  'intermittent_fasting',
  'hair_loss_prevention',
  'anti_inflammatory_diet',
  'foam_rolling',
  'dental_arch_awareness',
  'social_confidence',
  'stress_meditation',
  'scm_stretch',
  'neck_isometric_series',
  'fascia_face_release',
  'fascia_back_release',
];

const ADVANCED_IDS = [
  'tongue_ballooning',
  'zygo_pulling',
  'thumbpulling',
  'pulsatile_stimulation',
  'zygo_tape',
  'submandibular_push',
  'neck_curl',
  'intraoral_face_pull',
  'jawning',
  'derma_rolling',
];

const PROFILE_CATEGORY_WEIGHTS: Record<keyof PersonalizationProfile, Partial<Record<string, Partial<Record<CategoryId, number>>>>> = {
  timeline: {
    event_1_3: { skincare: 2, body_comp: 2, posture: 1, hyoid_neck: 1 },
    event_3_6: { posture: 1, jaw_oral: 1, skincare: 1 },
    event_6_plus: { jaw_oral: 2, hyoid_neck: 2, posture: 2, breathwork: 1 },
  },
  lifestyle: {
    desk: { posture: 3, stretching: 2, hyoid_neck: 1, breathwork: 1 },
    mixed: { posture: 1, breathwork: 1, sleep: 1 },
    active: { sleep: 2, body_comp: 1, stretching: 1, breathwork: 1 },
  },
  routineStyle: {
    micro: { breathwork: 2, posture: 1, circadian: 1 },
    structured: { posture: 1, jaw_oral: 1, sleep: 1, skincare: 1 },
    intense: { hyoid_neck: 2, jaw_oral: 2, body_comp: 1 },
  },
  priorityBias: {
    fast_wins: { skincare: 2, body_comp: 2, posture: 1 },
    sustainable: { sleep: 2, circadian: 2, breathwork: 1, posture: 1 },
    balanced: { posture: 1, jaw_oral: 1, sleep: 1, skincare: 1 },
  },
  constraints: {
    tmj_sensitivity: { jaw_oral: -2, hyoid_neck: -1 },
    braces_or_aligners: { jaw_oral: -2 },
    neck_pain: { hyoid_neck: -2, posture: -1 },
    skin_sensitivity: { skincare: -1 },
  },
};

const CONSTRAINT_TECHNIQUE_PENALTIES: Record<string, string[]> = {
  tmj_sensitivity: [
    'progressive_chewing',
    'tongue_chewing',
    'tongue_ballooning',
    'jaw_opening_isometric',
    'intraoral_face_pull',
  ],
  braces_or_aligners: [
    'progressive_chewing',
    'tongue_chewing',
    'tongue_ballooning',
    'thumbpulling',
    'intraoral_face_pull',
    'zygo_pulling',
  ],
  neck_pain: [
    'neck_curl',
    'submandibular_push',
    'shaker_exercise',
    'ctar',
  ],
  skin_sensitivity: [
    'tretinoin_protocol',
    'derma_rolling',
    'vitamin_c_serum',
  ],
};

const byId = (techniques: Technique[]): Record<string, Technique> =>
  Object.fromEntries(techniques.map((t) => [t.id, t]));

const addCategoryWeights = (
  weights: Map<CategoryId, number>,
  additions?: Partial<Record<CategoryId, number>>
) => {
  if (!additions) return;

  for (const [category, value] of Object.entries(additions) as [CategoryId, number][]) {
    weights.set(category, (weights.get(category) ?? 0) + value);
  }
};

const normalizeProfile = (profile?: PersonalizationProfile): PersonalizationProfile =>
  profile ?? defaultPersonalizationProfile;

const buildCategoryWeights = (profile: PersonalizationProfile): Map<CategoryId, number> => {
  const weights = new Map<CategoryId, number>();

  addCategoryWeights(weights, PROFILE_CATEGORY_WEIGHTS.timeline[profile.timeline] as Partial<Record<CategoryId, number>>);
  addCategoryWeights(weights, PROFILE_CATEGORY_WEIGHTS.lifestyle[profile.lifestyle] as Partial<Record<CategoryId, number>>);
  addCategoryWeights(weights, PROFILE_CATEGORY_WEIGHTS.routineStyle[profile.routineStyle] as Partial<Record<CategoryId, number>>);
  addCategoryWeights(weights, PROFILE_CATEGORY_WEIGHTS.priorityBias[profile.priorityBias] as Partial<Record<CategoryId, number>>);

  for (const constraint of profile.constraints) {
    addCategoryWeights(weights, PROFILE_CATEGORY_WEIGHTS.constraints[constraint] as Partial<Record<CategoryId, number>>);
  }

  return weights;
};

const buildTechniquePenalties = (profile: PersonalizationProfile): Set<string> => {
  const penalties = new Set<string>();

  for (const constraint of profile.constraints) {
    const ids = CONSTRAINT_TECHNIQUE_PENALTIES[constraint];
    if (!ids) continue;
    ids.forEach((id) => penalties.add(id));
  }

  return penalties;
};

const baseExperienceBoost = (id: string, experienceLevel: ExperienceLevel): number => {
  if (experienceLevel === 'beginner') {
    return FOUNDATION_IDS.includes(id) ? 10 : -3;
  }
  if (experienceLevel === 'intermediate') {
    if (FOUNDATION_IDS.includes(id)) return 6;
    if (INTERMEDIATE_IDS.includes(id)) return 8;
    return -2;
  }

  if (FOUNDATION_IDS.includes(id)) return 3;
  if (INTERMEDIATE_IDS.includes(id)) return 6;
  if (ADVANCED_IDS.includes(id)) return 10;
  return 0;
};

export const getTechniqueSelectionReason = (
  technique: Technique,
  goals: string[],
  faceScanAreas: FaceScanArea[],
  profile: PersonalizationProfile
): string => {
  const hits: string[] = [];
  const selectedGoals = goals.length === 0 ? ['all'] : goals;

  const goalMatched = selectedGoals.some((goal) =>
    (GOAL_CATEGORIES[goal] ?? GOAL_CATEGORIES.all).includes(technique.category)
  );
  if (goalMatched) hits.push('matches your selected goals');

  const scanMatched = faceScanAreas.some((area) => (SCAN_AREA_TECHNIQUES[area] ?? []).includes(technique.id));
  if (scanMatched) hits.push('targets your top face scan priorities');

  if (profile.lifestyle === 'desk' && (technique.category === 'posture' || technique.category === 'stretching')) {
    hits.push('fits your desk-heavy daily routine');
  }
  if (profile.priorityBias === 'fast_wins' && (technique.category === 'skincare' || technique.category === 'body_comp')) {
    hits.push('supports faster visible wins');
  }
  if (profile.priorityBias === 'sustainable' && (technique.category === 'sleep' || technique.category === 'circadian')) {
    hits.push('supports long-term sustainable progress');
  }
  if (profile.routineStyle === 'micro' && technique.durationSeconds && technique.durationSeconds <= 120) {
    hits.push('fits your micro-habit preference');
  }

  if (hits.length === 0) {
    return 'Selected to keep category diversity and progression balance in your daily protocol.';
  }

  return `Selected because it ${hits.slice(0, 2).join(' and ')}.`;
};

const compareByScoreThenOrder = (
  left: { score: number; orderIndex: number },
  right: { score: number; orderIndex: number }
) => {
  if (right.score !== left.score) return right.score - left.score;
  return left.orderIndex - right.orderIndex;
};

export function generateProtocol(
  goals: string[],
  dailyTimeMinutes: number,
  experienceLevel: ExperienceLevel,
  presetId: string = defaultCompositionPresetId,
  faceScanAreas: FaceScanArea[] = [],
  profile?: PersonalizationProfile
): Technique[] {
  const normalizedProfile = normalizeProfile(profile);
  const preset = getCompositionPreset(presetId) ?? getCompositionPreset(defaultCompositionPresetId);
  const available = composeTechniques(preset ? preset.techniquePacks : ['core']);
  const availableById = byId(available);

  const selectedGoals = goals.length === 0 ? ['all'] : goals;
  const relevantCategories = new Set<CategoryId>();

  for (const goal of selectedGoals) {
    const cats = GOAL_CATEGORIES[goal] ?? GOAL_CATEGORIES.all;
    cats.forEach((category) => relevantCategories.add(category));
  }

  for (const area of faceScanAreas) {
    const cats = SCAN_AREA_CATEGORIES[area];
    if (cats) cats.forEach((category) => relevantCategories.add(category));
  }

  const boostedIds = new Set<string>();
  for (const area of faceScanAreas) {
    const techIds = SCAN_AREA_TECHNIQUES[area];
    if (techIds) techIds.forEach((id) => boostedIds.add(id));
  }

  let orderedIds: string[];
  switch (experienceLevel) {
    case 'beginner':
      orderedIds = [...FOUNDATION_IDS];
      break;
    case 'intermediate':
      orderedIds = [...FOUNDATION_IDS, ...INTERMEDIATE_IDS];
      break;
    default:
      orderedIds = [...FOUNDATION_IDS, ...INTERMEDIATE_IDS, ...ADVANCED_IDS];
      break;
  }

  const categoryWeights = buildCategoryWeights(normalizedProfile);
  const techniquePenalties = buildTechniquePenalties(normalizedProfile);

  const candidates = available
    .filter((technique) => relevantCategories.has(technique.category))
    .map((technique) => {
      const orderIndex = orderedIds.indexOf(technique.id);
      const inOrdered = orderIndex >= 0;

      let score = 0;

      score += inOrdered ? 20 - Math.min(orderIndex, 20) : -4;
      score += baseExperienceBoost(technique.id, experienceLevel);
      score += (categoryWeights.get(technique.category) ?? 0) * 3;

      if (boostedIds.has(technique.id)) {
        score += 14;
      }

      if (techniquePenalties.has(technique.id)) {
        score -= 11;
      }

      if (normalizedProfile.routineStyle === 'micro' && technique.durationSeconds && technique.durationSeconds <= 120) {
        score += 4;
      }
      if (normalizedProfile.routineStyle === 'intense' && technique.durationSeconds && technique.durationSeconds >= 180) {
        score += 3;
      }
      if (normalizedProfile.priorityBias === 'fast_wins' && (technique.category === 'skincare' || technique.category === 'body_comp')) {
        score += 4;
      }
      if (normalizedProfile.priorityBias === 'sustainable' && (technique.category === 'sleep' || technique.category === 'circadian' || technique.category === 'breathwork')) {
        score += 3;
      }

      return {
        technique,
        score,
        orderIndex: inOrdered ? orderIndex : 999,
      };
    })
    .sort(compareByScoreThenOrder);

  const closest = Object.keys(TECHNIQUE_COUNTS)
    .map(Number)
    .reduce((prev, curr) =>
      Math.abs(curr - dailyTimeMinutes) < Math.abs(prev - dailyTimeMinutes) ? curr : prev
    );
  const targetCount = TECHNIQUE_COUNTS[closest] ?? 8;

  const result: Technique[] = [];
  const categoryCount: Record<string, number> = {};

  for (const entry of candidates) {
    if (result.length >= targetCount) break;
    const count = categoryCount[entry.technique.category] ?? 0;
    if (count >= 3) continue;
    result.push(entry.technique);
    categoryCount[entry.technique.category] = count + 1;
  }

  return result;
}
