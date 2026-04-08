import type { LearnArticle } from './learn';

export const mentalArticles: LearnArticle[] = [
  {
    id: 'cortisol_is_ruining_your_face',
    title: 'Cortisol Is Ruining Your Face',
    subtitle: 'Chronic stress affects skin, puffiness, and facial recovery speed',
    emoji: '⚠️',
    category: 'mental',
    readTimeMinutes: 4,
    content: [
      'Cortisol is useful in acute stress, but chronically elevated cortisol shifts the body toward inflammation and poor recovery. In appearance terms, this often shows up as worse sleep, duller skin, and increased facial fluid retention. The face is often the first place this systemic stress becomes visible.',
      'Stress also drives behavior loops that amplify aesthetic decline: short sleep, poor food choices, and stimulant overuse. These inputs worsen acne, puffiness, and body composition trends, creating a feedback cycle that feels hard to break. Managing stress is therefore both a psychological and visual intervention.',
      'Daily stress regulation tools like breathwork, meditation, and structured downtime can lower baseline arousal over weeks. Combined with sleep consistency and reduced late stimulants, the visible effects become measurable. Cortisol management is not soft advice; it is high-leverage performance hygiene.',
    ],
    relatedTechniques: ['stress_meditation', 'sleep_hygiene', 'facial_bloat_reduction'],
  },
  {
    id: 'confidence_is_skill_not_trait',
    title: 'Confidence Is a Skill, Not a Trait',
    subtitle: 'Exposure and repetition build social comfort faster than motivation alone',
    emoji: '🎯',
    category: 'mental',
    readTimeMinutes: 4,
    content: [
      'Confidence is often framed as personality, but behavior science shows it is heavily trainable. Repeated exposure to social discomfort reduces threat response and increases perceived control. Your nervous system learns safety through reps, not through waiting to feel ready.',
      'Eye contact, vocal pacing, posture, and conversational listening are all trainable components of presence. As these improve, external feedback improves too, which reinforces internal confidence. This loop is why skill-based social practice outperforms abstract self-talk for most people.',
      'Use graded daily reps and objective tracking rather than all-or-nothing challenges. Progress is usually nonlinear, but trends become obvious over weeks when measured. Confidence becomes predictable when treated like a trainable protocol.',
    ],
    relatedTechniques: ['social_confidence', 'eye_contact_training', 'body_language', 'journaling_goals'],
  },
];
