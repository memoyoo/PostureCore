import type {
  ProfileConstraint,
  ProfileLifestyle,
  ProfilePriorityBias,
  ProfileRoutineStyle,
  ProfileTimeline,
} from '@/stores/useSettingsStore';

export const TIMELINE_OPTIONS: {
  id: ProfileTimeline;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    id: 'event_1_3',
    emoji: '⚡',
    label: '1-3 months',
    desc: 'I want visible wins quickly.',
  },
  {
    id: 'event_3_6',
    emoji: '📈',
    label: '3-6 months',
    desc: 'Balanced pace with strong consistency.',
  },
  {
    id: 'event_6_plus',
    emoji: '🧱',
    label: '6+ months',
    desc: 'Long-term structure and habit building.',
  },
  {
    id: 'prefer_not',
    emoji: '🤐',
    label: 'Prefer not to say',
    desc: 'Use a balanced default plan.',
  },
];

export const LIFESTYLE_OPTIONS: {
  id: ProfileLifestyle;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    id: 'desk',
    emoji: '💻',
    label: 'Desk-heavy',
    desc: 'Mostly seated during the day.',
  },
  {
    id: 'mixed',
    emoji: '🚶',
    label: 'Mixed',
    desc: 'Some movement, some desk time.',
  },
  {
    id: 'active',
    emoji: '🏃',
    label: 'Active',
    desc: 'Frequent movement or training.',
  },
  {
    id: 'prefer_not',
    emoji: '🤐',
    label: 'Prefer not to say',
    desc: 'Use a balanced default profile.',
  },
];

export const ROUTINE_STYLE_OPTIONS: {
  id: ProfileRoutineStyle;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    id: 'micro',
    emoji: '⏱️',
    label: 'Micro habits',
    desc: 'Small actions, low friction, repeat daily.',
  },
  {
    id: 'structured',
    emoji: '🧭',
    label: 'Structured plan',
    desc: 'Clear sequence and steady pacing.',
  },
  {
    id: 'intense',
    emoji: '🔥',
    label: 'High intensity',
    desc: 'Higher challenge and progression.',
  },
  {
    id: 'prefer_not',
    emoji: '🤐',
    label: 'Prefer not to say',
    desc: 'Use a balanced training style.',
  },
];

export const PRIORITY_BIAS_OPTIONS: {
  id: ProfilePriorityBias;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    id: 'fast_wins',
    emoji: '🚀',
    label: 'Fast visible wins',
    desc: 'Emphasize quick feedback loops.',
  },
  {
    id: 'sustainable',
    emoji: '🌱',
    label: 'Long-term sustainability',
    desc: 'Build habits that compound over time.',
  },
  {
    id: 'balanced',
    emoji: '⚖️',
    label: 'Balanced',
    desc: 'Mix visible changes and durability.',
  },
  {
    id: 'prefer_not',
    emoji: '🤐',
    label: 'Prefer not to say',
    desc: 'Use a balanced recommendation style.',
  },
];

export const CONSTRAINT_OPTIONS: {
  id: ProfileConstraint;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    id: 'tmj_sensitivity',
    emoji: '🦷',
    label: 'TMJ sensitivity',
    desc: 'Jaw joints get irritated easily.',
  },
  {
    id: 'braces_or_aligners',
    emoji: '😁',
    label: 'Braces or aligners',
    desc: 'Need lower-force oral work.',
  },
  {
    id: 'neck_pain',
    emoji: '🫀',
    label: 'Neck discomfort',
    desc: 'Need gentler neck loading.',
  },
  {
    id: 'skin_sensitivity',
    emoji: '🧴',
    label: 'Skin sensitivity',
    desc: 'Need conservative skincare progression.',
  },
  {
    id: 'none',
    emoji: '✅',
    label: 'No major constraints',
    desc: 'Proceed with standard progression.',
  },
  {
    id: 'prefer_not',
    emoji: '🤐',
    label: 'Prefer not to say',
    desc: 'Use conservative defaults.',
  },
];
