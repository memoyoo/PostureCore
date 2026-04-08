import { ArticlePackId, TechniquePackId } from './packs';

export type CompositionPresetId =
  | 'core_only'
  | 'face_only'
  | 'minimal_morning'
  | 'full_looksmax';

export interface CompositionPreset {
  id: CompositionPresetId;
  label: string;
  description: string;
  techniquePacks: TechniquePackId[];
  articlePacks: ArticlePackId[];
}

export const compositionPresets: CompositionPreset[] = [
  {
    id: 'core_only',
    label: 'Core Foundation',
    description: 'Original jaw, posture, breathing, and circadian system only.',
    techniquePacks: ['core'],
    articlePacks: ['core'],
  },
  {
    id: 'face_only',
    label: 'Face Focus',
    description: 'Jaw, neck, skin, teeth, and grooming focused stack.',
    techniquePacks: ['core', 'skincare', 'hair_grooming', 'teeth'],
    articlePacks: ['core', 'skincare', 'hair_grooming', 'teeth'],
  },
  {
    id: 'minimal_morning',
    label: 'Minimal Morning',
    description: 'A lean stack for users who want fast morning wins.',
    techniquePacks: ['core', 'skincare', 'supplements'],
    articlePacks: ['core', 'skincare', 'supplements'],
  },
  {
    id: 'full_looksmax',
    label: 'Full Looksmax',
    description: 'Complete product experience across all systems.',
    techniquePacks: [
      'core',
      'skincare',
      'body_comp',
      'hair_grooming',
      'sleep',
      'supplements',
      'stretching',
      'teeth',
      'mental',
    ],
    articlePacks: [
      'core',
      'skincare',
      'body_comp',
      'hair_grooming',
      'sleep',
      'supplements',
      'stretching',
      'teeth',
      'mental',
    ],
  },
];

export const defaultCompositionPresetId: CompositionPresetId = 'full_looksmax';

export const getCompositionPreset = (id: string): CompositionPreset | undefined =>
  compositionPresets.find((preset) => preset.id === id);
