import { CategoryId } from './categories';
import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type SectionId =
  | 'face_jaw'
  | 'body_posture'
  | 'breathing_recovery'
  | 'grooming_nutrition'
  | 'mind_confidence';

export interface Section {
  id: SectionId;
  label: string;
  icon: IoniconName;
  description: string;
  categoryIds: CategoryId[];
}

export const sections: Section[] = [
  {
    id: 'face_jaw',
    label: 'Face & Jaw',
    icon: 'scan-outline',
    description: 'Jaw structure, neck support, oral posture, and dental aesthetics.',
    categoryIds: ['jaw_oral', 'hyoid_neck', 'teeth'],
  },
  {
    id: 'body_posture',
    label: 'Body & Posture',
    icon: 'body-outline',
    description: 'Spinal alignment, mobility, and body composition for structure and presence.',
    categoryIds: ['posture', 'height', 'stretching', 'body_comp'],
  },
  {
    id: 'breathing_recovery',
    label: 'Breathing & Recovery',
    icon: 'leaf-outline',
    description: 'Breathing patterns, drainage, circadian timing, and sleep recovery.',
    categoryIds: ['breathwork', 'lymphatic', 'circadian', 'sleep'],
  },
  {
    id: 'grooming_nutrition',
    label: 'Grooming & Nutrition',
    icon: 'sparkles-outline',
    description: 'Skin, hair, supplements, and daily grooming standards that elevate appearance.',
    categoryIds: ['skincare', 'hair_grooming', 'supplements'],
  },
  {
    id: 'mind_confidence',
    label: 'Mind & Confidence',
    icon: 'happy-outline',
    description: 'Stress control, confidence, and social behavior that shape your perceived value.',
    categoryIds: ['mental'],
  },
];
