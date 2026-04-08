import type { LearnArticle } from './learn';

export const hairArticles: LearnArticle[] = [
  {
    id: 'haircut_changes_face_shape',
    title: 'The Haircut That Changes Your Face Shape',
    subtitle: 'How cut geometry changes perceived proportion instantly',
    emoji: '✂️',
    category: 'grooming',
    readTimeMinutes: 4,
    content: [
      'Hair is a framing system for your face, so geometry changes perception fast. Tight sides plus controlled top volume can lengthen round faces, while side fullness can balance longer face shapes. This is not fashion theory alone, it is visual proportion mechanics.',
      'Most poor haircut outcomes come from copying styles with incompatible density, hairline, or growth pattern. A reference that works on straight high-density hair may fail on coarse, wavy, or thinning profiles. Matching references to your real hair characteristics is more important than trend choice.',
      'A strong barber workflow is diagnostic: identify face shape, note hair behavior, then set a repeatable maintenance plan. Minor iterations every cut outperform dramatic changes every few months. Consistency in shape is what creates a reliable aesthetic advantage.',
    ],
    relatedTechniques: ['face_shape_hair', 'grooming_checklist'],
  },
  {
    id: 'hair_loss_what_actually_works_evidence_only',
    title: 'Hair Loss: What Actually Works (Evidence Only)',
    subtitle: 'The big 3 still dominate outcomes for androgenetic loss',
    emoji: '🧪',
    category: 'grooming',
    readTimeMinutes: 5,
    content: [
      'Androgenetic alopecia is driven mainly by follicle sensitivity to DHT and progressive miniaturization. Because the mechanism is biological, cosmetic-only products rarely stop progression. Effective plans target the pathway directly and track objective response over time.',
      'Finasteride lowers DHT, minoxidil supports follicle activity, and ketoconazole improves scalp inflammatory environment. Together they form the most evidence-backed first-line framework in routine clinical practice. The largest determinant of success is adherence over months, not novelty products.',
      'Meaningful assessment requires consistent monthly photos, because hair cycles are slow and noisy in the short term. Side-effect tolerance should be discussed with a clinician before medication decisions. Evidence-based treatment plus early intervention usually outperforms delayed reactive care.',
    ],
    relatedTechniques: ['hair_loss_prevention', 'scalp_health'],
  },
  {
    id: 'eyebrows_most_underrated_feature',
    title: 'Eyebrows: The Most Underrated Feature',
    subtitle: 'Small brow changes dramatically alter expression and symmetry',
    emoji: '🪞',
    category: 'grooming',
    readTimeMinutes: 3,
    content: [
      'Eyebrows anchor eye framing and strongly affect perceived expression at first glance. Mild asymmetry, over-thinning, or unmanaged strays can make a face appear tired or unbalanced. In many cases, brow optimization has a larger social impact than people expect.',
      'Good brow work is mostly conservative subtraction with shape preservation. Removing too much upper brow bulk often feminizes or weakens facial framing unintentionally, and regrowth can be uneven after repeated over-plucking. Precision and restraint are the winning principles.',
      'Use landmark mapping, groom in bright neutral light, and check from normal social distance rather than only mirror-close distance. Weekly maintenance beats occasional aggressive correction. This approach keeps brows natural while improving structure and polish.',
    ],
    relatedTechniques: ['eyebrow_optimization', 'grooming_checklist'],
  },
];
