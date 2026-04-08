import type { LearnArticle } from './learn';

export const teethArticles: LearnArticle[] = [
  {
    id: 'your_dental_arch_is_your_jaw_width',
    title: 'Your Dental Arch Is Your Jaw Width',
    subtitle: 'Arch form affects smile width, airway, and lower-face support',
    emoji: '📐',
    category: 'teeth',
    readTimeMinutes: 4,
    content: [
      'Dental arch width is not only an orthodontic metric, it is a structural feature tied to facial appearance. Narrow arches are often associated with crowding, reduced tongue space, and tighter smile corridors. Broader, well-supported arches generally improve both aesthetics and oral function.',
      'Oral posture and breathing patterns matter because they create long-term force environments for the jaws. Low tongue posture and chronic mouth breathing can promote narrowing tendencies over years, while proper tongue rest and nasal breathing support healthier development patterns. This is why behavior and structure are tightly linked.',
      'When narrowing is significant, professional orthodontic assessment is important for safe and durable planning. Expansion, retention, and myofunctional habits work best as an integrated system. Lasting outcomes depend on both corrected structure and corrected daily function.',
    ],
    relatedTechniques: ['dental_arch_awareness', 'hard_food_diet', 'tongue_posture'],
  },
  {
    id: 'teeth_whitening_what_actually_works',
    title: 'Teeth Whitening: What Actually Works',
    subtitle: 'Peroxide chemistry, sensitivity control, and realistic expectations',
    emoji: '✨',
    category: 'teeth',
    readTimeMinutes: 3,
    content: [
      'Most effective whitening uses peroxide chemistry to oxidize stain molecules in enamel and dentin. At-home strips and in-office procedures use the same mechanism with different concentration and supervision. Faster is not always better if sensitivity control is poor.',
      'Whitening outcomes depend on stain type, adherence, and baseline oral hygiene. Extrinsic stains from food and smoking respond well, while some intrinsic discoloration is more resistant. Existing crowns, veneers, and fillings will not whiten, which can create shade mismatch.',
      'Sensitivity is common but usually manageable with spacing, dose control, and desensitizing toothpaste. Overuse of abrasive methods can damage enamel surface and worsen long-term appearance. A measured protocol beats aggressive short-term whitening every time.',
    ],
    relatedTechniques: ['teeth_whitening', 'oral_hygiene'],
  },
];
