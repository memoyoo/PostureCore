import type { LearnArticle } from './learn';

export const supplementArticles: LearnArticle[] = [
  {
    id: 'supplement_stack_that_matters',
    title: 'The Supplement Stack That Actually Matters',
    subtitle: 'Prioritize high-evidence basics before niche additions',
    emoji: '💊',
    category: 'supplements',
    readTimeMinutes: 5,
    content: [
      'Supplements are best used as targeted gap-fillers, not as replacements for sleep, diet, and training. Most people overspend on low-evidence products while underperforming core habits that drive most outcomes. The highest-return stack is usually smaller than marketing suggests.',
      'Reliable anchors include vitamin D when deficient, omega-3 when fish intake is low, magnesium for common insufficiency patterns, and creatine for performance and cognition support. Their effects are usually moderate but consistent when context is right. Randomly stacking ten compounds rarely beats using four proven ones correctly.',
      'Dose and safety should follow labs, medical history, and realistic goals rather than influencer protocols. More is not always better, especially with fat-soluble vitamins and combined mineral products. A minimal, measurable stack with periodic review is the most sustainable strategy.',
    ],
    relatedTechniques: ['bone_health_stack', 'anti_inflammatory_diet', 'creatine'],
  },
  {
    id: 'collagen_does_it_actually_help',
    title: 'Collagen: Does Eating It Actually Help?',
    subtitle: 'What studies suggest about skin hydration and elasticity',
    emoji: '🧵',
    category: 'supplements',
    readTimeMinutes: 4,
    content: [
      'Ingested collagen is digested into peptides and amino acids, so it does not become skin collagen directly in a simple one-to-one way. However, some collagen-derived peptides appear to influence fibroblast signaling and extracellular matrix activity. That makes collagen plausible, but not magic.',
      'Meta-analyses of randomized controlled trials show modest improvements in skin hydration and elasticity after roughly 8 to 12 weeks in many groups. Effects are generally subtle and additive, not dramatic as a standalone intervention. Product quality, dose consistency, and baseline protein intake all influence response.',
      'Collagen works best when paired with adequate protein, vitamin C, UV protection, and sleep quality. If those fundamentals are weak, collagen alone underperforms. Think of it as one supportive lever within a broader skin and recovery system.',
    ],
    relatedTechniques: ['collagen_protocol', 'vitamin_c_serum', 'sun_protection'],
  },
  {
    id: 'ancestors_didnt_need_braces_expanded',
    title: "Your Ancestors Didn't Need Braces (expanded)",
    subtitle: 'How hard diets and oral function shaped wider arches historically',
    emoji: '🦷',
    category: 'supplements',
    readTimeMinutes: 5,
    content: [
      'Anthropological data from many pre-industrial populations show broader arches and less crowding than modern cohorts. Human genetics did not change that quickly, but chewing environment and oral function changed dramatically with processed foods. Reduced masticatory load likely altered developmental inputs to jaw growth.',
      'Soft diets lower chewing demand while mouth breathing and low tongue posture can increase narrowing forces over time. This combination helps explain why modern malocclusion is common despite similar ancestry. Structure follows repeated functional inputs more than most people realize.',
      'You cannot fully recreate ancestral conditions, but you can restore key mechanical signals. Harder foods, bilateral chewing, and stable tongue posture provide daily loading that modern diets often lack. In adults, these habits improve function and support treatment durability even when structural change is slower.',
    ],
    relatedTechniques: ['hard_food_diet', 'dental_arch_awareness', 'tongue_posture'],
  },
];
