import type { LearnArticle } from './learn';

export const sleepArticles: LearnArticle[] = [
  {
    id: 'what_happens_to_face_during_sleep',
    title: 'What Happens to Your Face During Sleep',
    subtitle: 'Overnight repair drives skin quality and morning facial definition',
    emoji: '😴',
    category: 'sleep',
    readTimeMinutes: 4,
    content: [
      'Deep sleep is a recovery window where growth hormone pulses, tissue repair rises, and inflammatory signaling drops. Skin barrier repair and collagen maintenance depend heavily on sleep continuity and duration. Fragmented nights often show up as dullness, puffiness, and slower acne recovery.',
      'Sleep restriction increases cortisol and sympathetic activation, both of which worsen fluid retention and skin reactivity. It also impairs glucose control and appetite signals, indirectly pushing body composition in a direction that blurs facial structure. This is why poor sleep can erase the visible gains from good daytime habits.',
      'The practical fix is boring but powerful: consistent sleep schedule, dark cool room, and lower pre-bed stimulation. When sleep quality improves for a few weeks, most people notice better skin tone and less morning swelling. Sleep is not passive downtime for aesthetics; it is active remodeling time.',
    ],
    relatedTechniques: ['sleep_hygiene', 'pre_sleep_routine', 'sleep_position'],
  },
  {
    id: 'sleep_position_ruining_symmetry',
    title: "The Sleep Position That's Ruining Your Symmetry",
    subtitle: 'Overnight mechanical loading can bias soft tissue patterns over years',
    emoji: '🛌',
    category: 'sleep',
    readTimeMinutes: 3,
    content: [
      'Spending hours with one side compressed against a pillow can reinforce asymmetrical soft tissue patterns over time. Side-dependent fluid pooling also makes one side of the face appear puffier in the morning. Day to day this looks small, but cumulative effects can become obvious in photos.',
      'Back sleeping reduces direct facial compression and usually improves cervical neutrality if pillow height is correct. It is not mandatory for everyone, especially when airway issues worsen in supine position. Breathing quality and sleep continuity still come first.',
      'If side sleeping is your norm, alternate sides and optimize pillow support to keep neck aligned. Avoid pressing your face deeply into the pillow and use smooth pillowcase fabric to reduce friction creasing. Position strategy is a low-effort long-term symmetry intervention.',
    ],
    relatedTechniques: ['sleep_position', 'sleep_hygiene'],
  },
];
