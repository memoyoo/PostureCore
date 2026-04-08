import type { LearnArticle } from './learn';

export const skincareArticles: LearnArticle[] = [
  {
    id: 'why_skin_first_thing_people_see',
    title: 'Why Your Skin Is the First Thing People See',
    subtitle: 'Skin quality is a fast health and age signal',
    emoji: '🧴',
    category: 'skincare',
    readTimeMinutes: 4,
    content: [
      'Humans evaluate faces quickly, and skin quality is one of the earliest visual cues your brain uses. Even when bone structure is identical, smoother texture and more even tone consistently raise attractiveness ratings in perception studies. That is why improving skin can create a larger visual upgrade than most people expect.',
      'Skin acts as a barrier made of lipids, proteins, immune cells, and microbiome interactions. UV radiation, poor sleep, and chronic stress increase oxidative damage and inflammation, which show up as dullness, breakouts, and uneven pigmentation. These processes are gradual, so many people underestimate how much daily habits are driving what they see in the mirror.',
      'A high-return strategy is simple and sustainable: gentle cleansing, barrier support, and daily broad-spectrum SPF. Add actives one at a time and evaluate over 8 to 12 weeks, because epidermal turnover and collagen remodeling are not instant. Consistency beats intensity for almost every skin concern.',
    ],
    relatedTechniques: ['basic_skincare_routine', 'sun_protection', 'vitamin_c_serum'],
  },
  {
    id: 'science_of_retinoids',
    title: 'The Science of Retinoids',
    subtitle: 'Why tretinoin works for acne, texture, and aging',
    emoji: '🧬',
    category: 'skincare',
    readTimeMinutes: 5,
    content: [
      'Retinoids are vitamin A derivatives that influence skin cell behavior by binding nuclear receptors. Tretinoin is already active retinoic acid, while retinol requires conversion steps in skin before it can work. This difference explains why tretinoin is usually stronger and also more irritating at the start.',
      'Clinical data show retinoids normalize keratinization, reduce comedone formation, and improve collagen signaling over time. They are foundational in acne treatment and also improve fine lines, roughness, and post-inflammatory texture changes. Results are real but delayed, which is why many users quit too early.',
      'The key is dose progression and irritation management, not maximum strength on day one. Starting low, buffering with moisturizer, and increasing frequency slowly reduces dropout during retinization. Daily SPF is mandatory because retinoid-treated skin is more vulnerable to UV-triggered irritation and pigmentation.',
    ],
    relatedTechniques: ['tretinoin_protocol', 'basic_skincare_routine', 'sun_protection'],
  },
  {
    id: 'spf_anti_aging_drug_nobody_takes',
    title: 'SPF: The Anti-Aging Drug Nobody Takes',
    subtitle: 'Photoaging prevention is easier than photoaging repair',
    emoji: '☀️',
    category: 'skincare',
    readTimeMinutes: 4,
    content: [
      'Most visible facial aging comes from cumulative UV exposure rather than intrinsic aging alone. UVA penetrates deeper and accelerates collagen breakdown, while UVB contributes more direct sunburn and DNA stress. Broad-spectrum sunscreen interrupts both pathways before damage compounds.',
      'Longitudinal studies show daily sunscreen users develop fewer wrinkles and pigment changes than inconsistent users. This gap grows over years because UV damage is cumulative and often invisible until it becomes obvious. Delaying sunscreen until damage appears is the skincare equivalent of waiting to brake after impact.',
      'Application quality matters as much as product choice. Under-dosing and missed reapplication are the most common failure points, especially during outdoor days. Pairing SPF with hats, shade, and antioxidant support produces stronger long-term outcomes than any single product alone.',
    ],
    relatedTechniques: ['sun_protection', 'vitamin_c_serum', 'basic_skincare_routine'],
  },
  {
    id: 'acne_types_and_what_fixes_each',
    title: 'Acne Types and What Actually Fixes Each One',
    subtitle: 'Comedonal, inflammatory, and cystic acne need different plans',
    emoji: '🔍',
    category: 'skincare',
    readTimeMinutes: 5,
    content: [
      'Acne is not one disease pattern, so one product rarely solves every case. Comedonal acne responds best to comedolytic retinoids and keratolytic support, while inflammatory lesions often need antimicrobial help too. Nodulocystic acne has higher scarring risk and usually needs faster medical escalation.',
      'Adapalene and tretinoin reduce microcomedone formation, while benzoyl peroxide lowers bacterial burden without classic antibiotic resistance patterns. Salicylic acid can help oily congestion, but overuse may disrupt the barrier and prolong irritation. Treatment choice should follow lesion type, not social media hype.',
      'Evaluate progress in 8 to 12 week blocks and avoid changing routines every few days. Picking, harsh scrubs, and over-layering actives usually increase inflammation and post-acne marks. Early dermatology intervention for severe or scarring acne prevents long-term texture damage.',
    ],
    relatedTechniques: ['acne_protocol', 'tretinoin_protocol', 'basic_skincare_routine'],
  },
];
