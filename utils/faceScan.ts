import type { FaceScanArea } from '@/data/techniques';
import type { FaceScanScores } from '@/stores/useFaceScanStore';

/**
 * Landmark indices from MediaPipe Face Mesh (468 points).
 * These map to specific facial features used in scoring.
 */
const LM = {
  // Midline
  noseTip: 1,
  noseBridge: 6,
  chin: 152,
  foreheadCenter: 10,

  // Left side
  leftEyeOuter: 33,
  leftEyeInner: 133,
  leftCheek: 234,
  leftJawAngle: 172,
  leftEar: 234,
  leftTemple: 127,

  // Right side
  rightEyeOuter: 263,
  rightEyeInner: 362,
  rightCheek: 454,
  rightJawAngle: 397,
  rightEar: 454,
  rightTemple: 356,

  // Facial thirds boundaries
  hairlineApprox: 10,  // top of forehead
  browCenter: 9,       // glabella
  noseBase: 2,         // subnasale
  chinBottom: 152,

  // Jaw contour
  leftJaw: 132,
  rightJaw: 361,
};

type Point3D = [number, number, number];

const dist = (a: Point3D, b: Point3D): number =>
  Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);

const dist2d = (a: Point3D, b: Point3D): number =>
  Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);

const midpoint = (a: Point3D, b: Point3D): Point3D => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
  (a[2] + b[2]) / 2,
];

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

/**
 * Calculate symmetry score by comparing left/right landmark distances from midline.
 * Higher = more symmetric.
 */
function calculateSymmetry(landmarks: Point3D[]): number {
  const mid = midpoint(landmarks[LM.leftEyeInner], landmarks[LM.rightEyeInner]);

  const pairs = [
    [LM.leftEyeOuter, LM.rightEyeOuter],
    [LM.leftCheek, LM.rightCheek],
    [LM.leftJawAngle, LM.rightJawAngle],
    [LM.leftTemple, LM.rightTemple],
    [LM.leftJaw, LM.rightJaw],
  ];

  let totalDeviation = 0;
  for (const [left, right] of pairs) {
    const dLeft = dist2d(landmarks[left], mid);
    const dRight = dist2d(landmarks[right], mid);
    const avg = (dLeft + dRight) / 2;
    if (avg > 0) {
      totalDeviation += Math.abs(dLeft - dRight) / avg;
    }
  }

  const avgDeviation = totalDeviation / pairs.length;
  // 0% deviation = 100 score, 15%+ deviation = ~50 score
  return clamp(Math.round(100 - avgDeviation * 350), 30, 100);
}

/**
 * Calculate forward growth score based on midface depth-to-width ratio.
 * Well-projected faces have a higher depth ratio.
 */
function calculateForwardGrowth(landmarks: Point3D[]): number {
  const faceWidth = dist2d(landmarks[LM.leftCheek], landmarks[LM.rightCheek]);
  const noseBridge = landmarks[LM.noseBridge];
  const noseTip = landmarks[LM.noseTip];

  // Forward projection is the Z-depth difference between nose tip and ears
  const midEarZ = (landmarks[LM.leftEar][2] + landmarks[LM.rightEar][2]) / 2;
  const noseProjection = Math.abs(noseTip[2] - midEarZ);

  if (faceWidth === 0) return 50;

  const ratio = noseProjection / faceWidth;
  // Typical ratio ~0.3-0.5 for good forward growth
  return clamp(Math.round(ratio * 200 + 20), 30, 100);
}

/**
 * Calculate jaw definition by measuring the chin-jaw angle-ear angle.
 * Sharper angles = better definition.
 */
function calculateJawDefinition(landmarks: Point3D[]): number {
  const chin = landmarks[LM.chin];
  const leftJaw = landmarks[LM.leftJawAngle];
  const rightJaw = landmarks[LM.rightJawAngle];

  // Measure angle at jaw points
  const leftAngle = Math.atan2(chin[1] - leftJaw[1], chin[0] - leftJaw[0]);
  const rightAngle = Math.atan2(chin[1] - rightJaw[1], chin[0] - rightJaw[0]);

  // Measure jaw width relative to face
  const jawWidth = dist2d(leftJaw, rightJaw);
  const cheekWidth = dist2d(landmarks[LM.leftCheek], landmarks[LM.rightCheek]);

  if (cheekWidth === 0) return 50;

  const widthRatio = jawWidth / cheekWidth;
  const angleDelta = Math.abs(leftAngle - rightAngle);

  // Good jaw: width ratio ~0.85-1.0, symmetric angles
  const widthScore = clamp(widthRatio * 100, 40, 100);
  const angleScore = clamp(100 - angleDelta * 100, 50, 100);

  return Math.round(widthScore * 0.7 + angleScore * 0.3);
}

/**
 * Calculate facial thirds proportions.
 * Ideal: roughly equal thirds (upper, middle, lower).
 */
function calculateFacialThirds(landmarks: Point3D[]): {
  upper: number;
  middle: number;
  lower: number;
  score: number;
} {
  const hairline = landmarks[LM.hairlineApprox];
  const brow = landmarks[LM.browCenter];
  const noseBase = landmarks[LM.noseBase];
  const chin = landmarks[LM.chinBottom];

  const upper = dist2d(hairline, brow);
  const middle = dist2d(brow, noseBase);
  const lower = dist2d(noseBase, chin);
  const total = upper + middle + lower;

  if (total === 0) return { upper: 0.33, middle: 0.33, lower: 0.33, score: 50 };

  const ratios = {
    upper: upper / total,
    middle: middle / total,
    lower: lower / total,
  };

  // Score based on deviation from ideal 1/3 each
  const ideal = 1 / 3;
  const deviation =
    Math.abs(ratios.upper - ideal) +
    Math.abs(ratios.middle - ideal) +
    Math.abs(ratios.lower - ideal);

  // 0 deviation = 100, max realistic deviation (~0.3) = ~50
  const score = clamp(Math.round(100 - deviation * 200), 30, 100);

  return { ...ratios, score };
}

/**
 * Calculate overall score as weighted average of subscores.
 */
function calculateOverallScore(
  symmetry: number,
  forwardGrowth: number,
  jawDef: number,
  thirdsScore: number
): number {
  return Math.round(
    symmetry * 0.3 +
    forwardGrowth * 0.25 +
    jawDef * 0.25 +
    thirdsScore * 0.2
  );
}

/**
 * Estimate potential improvement score.
 * Areas with lower scores have more room for improvement via the app's techniques.
 */
function calculatePotentialScore(
  overall: number,
  symmetry: number,
  forwardGrowth: number,
  jawDef: number
): number {
  // Estimate max 15-25 point improvement for areas the app can influence
  const symmetryGain = symmetry < 70 ? 8 : 3;
  const growthGain = forwardGrowth < 70 ? 12 : 5;
  const jawGain = jawDef < 70 ? 10 : 4;

  return clamp(overall + symmetryGain + growthGain + jawGain, overall, 98);
}

/**
 * Detect improvement areas based on scores.
 */
function detectAreas(scores: {
  symmetry: number;
  forwardGrowth: number;
  jawDefinition: number;
  thirdsScore: number;
}): FaceScanArea[] {
  const areas: FaceScanArea[] = [];

  if (scores.symmetry < 70) areas.push('asymmetry');
  if (scores.forwardGrowth < 65) areas.push('recessed_maxilla');
  if (scores.forwardGrowth < 55) areas.push('narrow_palate');
  if (scores.jawDefinition < 65) areas.push('weak_jawline');
  if (scores.jawDefinition < 55) areas.push('weak_hyoid');
  if (scores.thirdsScore < 60) areas.push('uneven_thirds');

  // Always suggest these common areas if nothing specific detected
  if (areas.length === 0) {
    areas.push('forward_head');
  }

  return areas;
}

/**
 * Main scoring function. Takes raw 468-point landmarks, returns full scores.
 */
export function analyzeFaceLandmarks(landmarks: Point3D[]): {
  scores: FaceScanScores;
  areas: FaceScanArea[];
} {
  const symmetry = calculateSymmetry(landmarks);
  const forwardGrowth = calculateForwardGrowth(landmarks);
  const jawDefinition = calculateJawDefinition(landmarks);
  const thirds = calculateFacialThirds(landmarks);
  const overall = calculateOverallScore(symmetry, forwardGrowth, jawDefinition, thirds.score);
  const potential = calculatePotentialScore(overall, symmetry, forwardGrowth, jawDefinition);

  const scores: FaceScanScores = {
    symmetry,
    forwardGrowth,
    jawDefinition,
    facialThirds: {
      upper: Math.round(thirds.upper * 100) / 100,
      middle: Math.round(thirds.middle * 100) / 100,
      lower: Math.round(thirds.lower * 100) / 100,
    },
    overallScore: overall,
    potentialScore: potential,
  };

  const areas = detectAreas({
    symmetry,
    forwardGrowth,
    jawDefinition,
    thirdsScore: thirds.score,
  });

  return { scores, areas };
}

/**
 * Generate simulated scores for testing / when MediaPipe isn't available.
 * Produces realistic-looking random scores.
 */
export function generateSimulatedScores(): {
  scores: FaceScanScores;
  areas: FaceScanArea[];
} {
  const rand = (min: number, max: number) =>
    Math.round(min + Math.random() * (max - min));

  const symmetry = rand(55, 85);
  const forwardGrowth = rand(50, 80);
  const jawDefinition = rand(45, 80);

  // Generate realistic thirds (slight deviations from 0.33)
  const upperBase = 0.33 + (Math.random() - 0.5) * 0.08;
  const middleBase = 0.33 + (Math.random() - 0.5) * 0.06;
  const lowerBase = 1 - upperBase - middleBase;
  const thirdsDeviation =
    Math.abs(upperBase - 1 / 3) +
    Math.abs(middleBase - 1 / 3) +
    Math.abs(lowerBase - 1 / 3);
  const thirdsScore = clamp(Math.round(100 - thirdsDeviation * 200), 30, 100);

  const overall = calculateOverallScore(symmetry, forwardGrowth, jawDefinition, thirdsScore);
  const potential = calculatePotentialScore(overall, symmetry, forwardGrowth, jawDefinition);

  const scores: FaceScanScores = {
    symmetry,
    forwardGrowth,
    jawDefinition,
    facialThirds: {
      upper: Math.round(upperBase * 100) / 100,
      middle: Math.round(middleBase * 100) / 100,
      lower: Math.round(lowerBase * 100) / 100,
    },
    overallScore: overall,
    potentialScore: potential,
  };

  const areas = detectAreas({
    symmetry,
    forwardGrowth,
    jawDefinition,
    thirdsScore,
  });

  return { scores, areas };
}
