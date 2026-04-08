import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type CategoryId =
  | 'jaw_oral'
  | 'posture'
  | 'breathwork'
  | 'lymphatic'
  | 'circadian'
  | 'height'
  | 'hyoid_neck'
  | 'skincare'
  | 'body_comp'
  | 'hair_grooming'
  | 'sleep'
  | 'supplements'
  | 'stretching'
  | 'teeth'
  | 'mental';

export interface Category {
  id: CategoryId;
  label: string;
  icon: IoniconName;
}

export const categories: Category[] = [
  { id: 'jaw_oral', label: 'Jaw / Oral', icon: 'fitness-outline' },
  { id: 'posture', label: 'Posture', icon: 'body-outline' },
  { id: 'breathwork', label: 'Breathwork', icon: 'leaf-outline' },
  { id: 'lymphatic', label: 'Lymphatic', icon: 'water-outline' },
  { id: 'circadian', label: 'Circadian', icon: 'sunny-outline' },
  { id: 'height', label: 'Height', icon: 'resize-outline' },
  { id: 'hyoid_neck', label: 'Hyoid / Neck', icon: 'skull-outline' },
  { id: 'skincare', label: 'Skincare', icon: 'sparkles-outline' },
  { id: 'body_comp', label: 'Body Composition', icon: 'barbell-outline' },
  { id: 'hair_grooming', label: 'Hair / Grooming', icon: 'cut-outline' },
  { id: 'sleep', label: 'Sleep', icon: 'moon-outline' },
  { id: 'supplements', label: 'Supplements', icon: 'medkit-outline' },
  { id: 'stretching', label: 'Stretching', icon: 'accessibility-outline' },
  { id: 'teeth', label: 'Teeth', icon: 'medical-outline' },
  { id: 'mental', label: 'Mental', icon: 'bulb-outline' },
];
