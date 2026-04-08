import { skincareArticles } from './learn-skincare';
import { bodyCompArticles } from './learn-bodycomp';
import { hairArticles } from './learn-hair';
import { sleepArticles } from './learn-sleep';
import { supplementArticles } from './learn-supplements';
import { stretchingArticles } from './learn-stretching';
import { teethArticles } from './learn-teeth';
import { mentalArticles } from './learn-mental';

export type LearnCategoryId =
  | 'foundations'
  | 'anatomy'
  | 'science'
  | 'techniques'
  | 'lifestyle'
  | 'skincare'
  | 'body'
  | 'grooming'
  | 'sleep'
  | 'supplements'
  | 'stretching'
  | 'teeth'
  | 'mental';

export interface LearnArticle {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  category: LearnCategoryId;
  readTimeMinutes: number;
  content: string[]; // Array of paragraphs (supports basic formatting)
  relatedTechniques?: string[]; // technique IDs
  videoUrl?: string;
}

export const learnCategories = [
  { id: 'foundations' as const, label: 'Foundations', emoji: '📖' },
  { id: 'anatomy' as const, label: 'Anatomy', emoji: '🦴' },
  { id: 'science' as const, label: 'Science', emoji: '🔬' },
  { id: 'techniques' as const, label: 'Deep Dives', emoji: '🎯' },
  { id: 'lifestyle' as const, label: 'Lifestyle', emoji: '⚡' },
  { id: 'skincare' as const, label: 'Skincare', emoji: '🧴' },
  { id: 'body' as const, label: 'Body', emoji: '🏋️' },
  { id: 'grooming' as const, label: 'Grooming', emoji: '✂️' },
  { id: 'sleep' as const, label: 'Sleep', emoji: '😴' },
  { id: 'supplements' as const, label: 'Supplements', emoji: '💊' },
  { id: 'stretching' as const, label: 'Stretching', emoji: '🧘' },
  { id: 'teeth' as const, label: 'Teeth', emoji: '🦷' },
  { id: 'mental' as const, label: 'Mental', emoji: '🧠' },
];

const coreArticles: LearnArticle[] = [
  // ── Foundations ──
  {
    id: 'what_is_mewing',
    title: 'What is Mewing?',
    subtitle: 'The foundation of everything in this app',
    emoji: '👅',
    category: 'foundations',
    readTimeMinutes: 4,
    content: [
      'Mewing is the practice of maintaining correct tongue posture — keeping your entire tongue pressed against the roof of your mouth, with lips sealed and teeth lightly together. It\'s named after Dr. John Mew, a British orthodontist who spent decades studying how oral posture affects facial development.',
      'Here\'s the core idea: your face isn\'t just genetics. It\'s shaped by the forces applied to it over time. The tongue is a powerful muscle that, when resting in the correct position, applies constant upward and forward force on the maxilla (upper jaw). Over months and years, this force influences how your facial bones develop and remodel.',
      'Dr. Mew observed that people in traditional societies who ate hard foods and maintained natural oral posture had wider jaws, straighter teeth, and more forward-grown faces. Modern soft diets and mouth breathing, he argued, lead to the narrow jaws and recessed faces we see today.',
      'Mewing isn\'t a quick fix. It\'s a posture correction — like fixing your back posture, but for your face. The younger you are, the faster results come (bones are more malleable). But adults can still see changes through bone remodeling, improved muscle tone, and better soft tissue positioning.',
      'The basics: tongue on the roof of your mouth (the WHOLE tongue, including the back third), lips sealed, teeth lightly touching or slightly apart, breathing through your nose. That\'s it. The hard part is making it unconscious — doing it 24/7, including during sleep.',
    ],
    relatedTechniques: ['tongue_posture', 'suction_hold_training', 'nasal_breathing'],
  },
  {
    id: 'orthotropics_history',
    title: 'The History of Orthotropics',
    subtitle: 'How one dentist challenged an entire industry',
    emoji: '📜',
    category: 'foundations',
    readTimeMinutes: 5,
    content: [
      'Orthotropics was developed by Dr. John Mew in the 1960s as an alternative to traditional orthodontics. While mainstream orthodontics focuses on straightening teeth (often by extracting some and using braces to align the rest), orthotropics focuses on guiding facial growth — encouraging the jaws to grow forward and wide enough that all teeth fit naturally.',
      'Dr. Mew\'s core argument: crooked teeth are a symptom, not the disease. The real problem is insufficient jaw development caused by soft modern diets, mouth breathing, and poor oral posture. Fix the cause, and the teeth straighten themselves.',
      'This put him at odds with the orthodontic establishment. The British Orthodontic Society eventually revoked his membership. But his ideas gained a massive following online, particularly through his son Dr. Mike Mew\'s YouTube channel, which has millions of subscribers.',
      'The "mewing" movement exploded around 2018-2019 when before-and-after posts started flooding Reddit and YouTube. While many claims are exaggerated, the underlying science — that mechanical forces influence bone remodeling (Wolff\'s Law) — is well-established in orthopedic medicine.',
      'Today, orthotropics exists in a gray zone: not fully accepted by mainstream dentistry, but with a growing body of supportive research and a massive community of practitioners reporting real results. The exercises in this app draw from orthotropic principles, clinical research, and the collective experience of that community.',
    ],
    relatedTechniques: ['tongue_posture', 'bilateral_chewing'],
  },
  {
    id: 'why_posture_matters',
    title: 'Why Posture Changes Your Face',
    subtitle: 'The chain from your pelvis to your jawline',
    emoji: '🧍',
    category: 'foundations',
    readTimeMinutes: 3,
    content: [
      'Your body is a kinetic chain. What happens at your pelvis affects your spine, which affects your neck, which affects your jaw and face. This isn\'t bro science — it\'s basic biomechanics.',
      'Forward head posture (where your head juts forward from looking at screens) pulls the hyoid bone down and back. The hyoid is a small floating bone in your neck that\'s connected to your tongue and jaw muscles. When it drops, it drags your jaw posture with it, makes nasal breathing harder, and encourages mouth breathing.',
      'Anterior pelvic tilt (where your hips tilt forward from sitting all day) creates a cascade: your lower back curves too much, your upper back rounds to compensate, your head pushes forward to balance, and suddenly your tongue can\'t maintain proper palate contact because your airway is compromised.',
      'This is why the app includes posture and height exercises alongside facial techniques. You can\'t mew properly with trash posture. Fix the foundation first — pelvis, spine, neck — and the oral posture corrections become natural instead of forced.',
      'The good news: posture is one of the fastest things to improve. Most people see noticeable changes in weeks, not months. And the "free height" from fixing APT and kyphosis is a nice bonus — 0.5 to 2 inches that you were just giving away to bad posture.',
    ],
    relatedTechniques: ['apt_correction', 'thoracic_extension', 'mckenzie_chin_tuck', 'deep_neck_flexor'],
  },

  // ── Anatomy ──
  {
    id: 'maxilla_explained',
    title: 'The Maxilla',
    subtitle: 'The bone that defines your midface',
    emoji: '💀',
    category: 'anatomy',
    readTimeMinutes: 3,
    content: [
      'The maxilla is your upper jaw bone. It\'s actually two bones fused together at the midpalatal suture (the seam running down the center of the roof of your mouth). It forms the floor of your eye sockets, the sides of your nose, and the roof of your mouth.',
      'Why it matters for looks: the position of your maxilla determines your cheekbone prominence, under-eye support, nose shape, and how your upper teeth sit. A well-developed, forward-grown maxilla gives you defined cheekbones, good under-eye support (no dark circles from hollow orbital floors), and a harmonious midface.',
      'A recessed maxilla — one that hasn\'t grown forward enough — creates the "flat face" look: less cheekbone definition, deeper-set eyes, and often a longer-looking face because the midface isn\'t projected forward.',
      'The midpalatal suture doesn\'t fully fuse until your mid-20s (and some research suggests it remains somewhat responsive even later). This is why techniques like mewing, palate expansion, and tongue chewing can still influence maxillary position in young adults.',
      'Every time your tongue pushes against your palate, it applies force to the maxilla. Proper swallowing (tongue-driven, not cheek-driven) applies thousands of micro-reps per day. This is why correct oral posture isn\'t just about the tongue — it\'s about remodeling the bone it rests against.',
    ],
    relatedTechniques: ['tongue_posture', 'thumbpulling', 'pulsatile_stimulation', 'tongue_chewing'],
  },
  {
    id: 'hyoid_bone',
    title: 'The Hyoid Bone',
    subtitle: 'The floating bone that controls your jawline',
    emoji: '🦴',
    category: 'anatomy',
    readTimeMinutes: 3,
    content: [
      'The hyoid is the only bone in your body that doesn\'t articulate with any other bone. It floats in your neck, suspended by muscles and ligaments, sitting just above your Adam\'s apple. And it has an outsized impact on how your jaw and neck look.',
      'The hyoid anchors your tongue muscles (hyoglossus, geniohyoid) and your swallowing muscles. Its position determines your jaw-neck angle — that sharp line between your chin and your neck that defines a strong jawline.',
      'When the hyoid sits high (close to the jaw), you get a tight, defined jaw-neck angle. When it drops low (from poor posture, weak muscles, or mouth breathing), you get a soft, undefined transition — what people call a "weak jawline" or double chin, even at low body fat.',
      'The muscles that elevate the hyoid are called the suprahyoid muscles (digastric, mylohyoid, geniohyoid, stylohyoid). These are specifically targeted by exercises like the Shaker exercise, CTAR, and submandibular push ups in this app.',
      'Here\'s what most people miss: you can have a perfectly defined jawbone and still look like you have a weak jaw if your hyoid is sitting low. The hyoid position is often MORE important than jaw bone structure for that "chiseled" look.',
    ],
    relatedTechniques: ['shaker_exercise', 'ctar', 'submandibular_push', 'jaw_opening_isometric'],
  },
  {
    id: 'zygomatic_arch',
    title: 'Zygomatic Arch & Cheekbones',
    subtitle: 'What actually creates cheekbone definition',
    emoji: '✨',
    category: 'anatomy',
    readTimeMinutes: 3,
    content: [
      'The zygomatic arch is the bony bridge that runs from your cheekbone to your ear. The zygomatic bone itself (the "cheekbone") sits at the front of this arch, right below and to the side of your eye. High, prominent zygomatic bones are one of the most universally attractive facial features.',
      'Cheekbone prominence comes from two things: the bone itself and the muscles covering it. The zygomaticus major muscle (the main "smile muscle") attaches to the zygomatic bone and pulls the corner of your mouth upward. When this muscle is toned and the bone is well-positioned, you get that high-cheekbone look.',
      'The zygomatic bone connects to the maxilla. When the maxilla is well-developed and forward-grown, it pushes the zygomatic bones outward and forward, creating natural projection. This is why mewing and maxillary expansion can improve cheekbone appearance — they influence the bone the cheekbone attaches to.',
      'Zygo pulling (an advanced technique in this app) applies direct gentle force to the zygomatic arch from inside the mouth. The theory is based on Wolff\'s Law: bone adapts to the forces placed on it. Light, sustained force along a vector can stimulate bone remodeling along that vector.',
      'Important: zygo pulling is advanced for a reason. The zygomatic area has important nerves and blood vessels. Always start with foundation exercises (mewing, proper swallowing) and only progress to manual bone techniques after weeks of building the basics.',
    ],
    relatedTechniques: ['zygo_pulling', 'zygo_tape', 'tongue_posture'],
  },

  // ── Science ──
  {
    id: 'wolffs_law',
    title: 'Wolff\'s Law',
    subtitle: 'How mechanical force reshapes bone',
    emoji: '🔬',
    category: 'science',
    readTimeMinutes: 3,
    content: [
      'Wolff\'s Law, formulated by German surgeon Julius Wolff in 1892, states that bone remodels in response to the mechanical forces placed upon it. Apply force along a vector, and over time, bone will strengthen and grow along that vector. Remove the force, and bone will gradually resorb.',
      'This isn\'t theoretical — it\'s the basis of orthodontics (braces move teeth through bone), orthopedic surgery (weight-bearing exercise prevents osteoporosis), and craniofacial development (palate expanders literally split the midpalatal suture with mechanical force).',
      'The force doesn\'t need to be large. Orthodontic braces apply only 1-2 Newtons of force — roughly the weight of a small apple resting on your teeth. The tongue, by comparison, can generate 1-5 Newtons against the palate. The key is CONSISTENCY: light force applied for hours every day beats heavy force applied for minutes.',
      'This is why mewing works as a principle: the tongue applies constant, light, directional force to the palate. Over months and years, this influences how the maxilla and surrounding bones remodel. It\'s not magic — it\'s the same physics that lets braces move teeth.',
      'The biological mechanism: mechanical stress activates osteoblasts (bone-building cells) along the force vector and osteoclasts (bone-removing cells) on the opposite side. The net effect is bone migration in the direction of force. Younger individuals have more active remodeling, which is why results come faster before the sutures fully fuse.',
    ],
    relatedTechniques: ['tongue_posture', 'zygo_pulling', 'thumbpulling', 'pulsatile_stimulation'],
  },
  {
    id: 'nasal_vs_mouth',
    title: 'Nasal vs Mouth Breathing',
    subtitle: 'Why how you breathe changes how you look',
    emoji: '🫁',
    category: 'science',
    readTimeMinutes: 4,
    content: [
      'Mouth breathing isn\'t just a bad habit — it\'s a facial development disaster. When you breathe through your mouth, your tongue drops from the palate, your jaw hangs open, and the forces on your facial bones shift from forward-and-outward to downward-and-backward.',
      'The result, well-documented in orthodontic literature, is "long face syndrome" (adenoid facies): narrow upper jaw, crowded teeth, recessed chin, flat cheekbones, and a long, narrow face. Studies comparing mouth-breathing children to nasal-breathing siblings show dramatic differences in facial structure.',
      'Nasal breathing does several things mouth breathing can\'t: it filters, warms, and humidifies air (protecting your lungs). It produces nitric oxide in the sinuses, which improves oxygen absorption by 10-15%. It maintains CO2 levels that are optimal for oxygen delivery to tissues.',
      'From a facial development perspective, nasal breathing keeps the mouth closed, which keeps the tongue on the palate, which applies expansion force to the maxilla. It\'s a virtuous cycle: breathe right → tongue up → jaw develops → breathing gets easier.',
      'Buteyko breathing (included in this app) specifically retrains your CO2 tolerance so nasal breathing becomes effortless. Mouth taping during sleep ensures you maintain nasal breathing for the 7-8 hours when you can\'t consciously control it. These aren\'t gimmicks — they\'re evidence-based interventions for a problem that affects up to 50% of the population.',
    ],
    relatedTechniques: ['nasal_breathing', 'buteyko_breathing', 'mouth_taping'],
  },

  // ── Techniques ──
  {
    id: 'proper_swallowing',
    title: 'The Correct Swallow',
    subtitle: 'You\'ve been swallowing wrong your whole life',
    emoji: '💧',
    category: 'techniques',
    readTimeMinutes: 3,
    content: [
      'Most people swallow using their cheeks and lips — a "suckle swallow" pattern leftover from infancy. Watch yourself in a mirror: if your cheeks tighten, your lips purse, or your chin dimples when you swallow, you\'re doing it wrong.',
      'The correct adult swallow is tongue-driven. The tongue tip presses the incisive papilla (the bump behind your upper front teeth), then the tongue body waves backward against the palate, pushing food or liquid back toward the throat. Your cheeks, lips, and chin should NOT move at all.',
      'Why this matters: you swallow 1,500-2,000 times per day. Each correct swallow is a rep that applies forward and upward force to the maxilla through the tongue. Each incorrect swallow uses the cheeks to create inward pressure that narrows the dental arch.',
      '1,500 reps per day × 365 days = over 500,000 reps per year. That\'s 500,000 opportunities to either expand or compress your palate. This is why swallow pattern correction might be the single most impactful habit change in this entire app.',
      'The "cheesy smile swallow" exercise in the app trains this pattern: by smiling wide (which disables your cheek muscles), you\'re forced to swallow using only your tongue. Practice with water first, then dry swallows, until the pattern becomes automatic.',
    ],
    relatedTechniques: ['swallow_awareness', 'cheesy_smile_swallow', 'myofunctional_therapy'],
  },
  {
    id: 'chewing_guide',
    title: 'The Complete Chewing Guide',
    subtitle: 'From regular gum to mastic — safely',
    emoji: '🦷',
    category: 'techniques',
    readTimeMinutes: 4,
    content: [
      'Hard chewing is one of the most effective ways to develop your masseter muscles (the main chewing muscles that define jaw width) and apply lateral force to the dental arches. But done wrong, it can cause TMJ problems, headaches, and facial bloating.',
      'The progression: Start with regular gum (2 weeks) → Falim gum, a Turkish sugar-free gum that\'s significantly harder (2 weeks) → Mastic gum, a natural resin from Greece that\'s the hardest chewing material commonly used (ongoing).',
      'Rules that prevent injury: Always chew on your BACK MOLARS, not your front teeth. Alternate sides or chew both sides simultaneously for symmetrical development. Take 1-2 rest days per week — your masseters need recovery just like any muscle. If your jaw clicks, pops, or hurts, STOP and drop back one level.',
      'Common mistake: chewing too much too fast. Your TMJ (jaw joint) has a cartilage disc that can become inflamed from overuse. Starting with mastic gum on day one is like trying to bench 225 on your first gym session. The progression exists for a reason.',
      'After each hard chewing session, massage your masseters (the muscles on the side of your jaw) and do some wide yawns to stretch the joint. Think of it like stretching after lifting — it prevents tightness and keeps the joint healthy.',
      'Expected timeline: Visible masseter growth in 4-8 weeks of consistent chewing. Jaw width changes (actual bone changes from the force) take 6+ months. This is a marathon, not a sprint.',
    ],
    relatedTechniques: ['bilateral_chewing', 'progressive_chewing', 'tongue_chewing'],
  },

  // ── Lifestyle ──
  {
    id: 'sleep_optimization',
    title: 'Sleep & Facial Development',
    subtitle: 'What happens to your face for 8 hours matters',
    emoji: '😴',
    category: 'lifestyle',
    readTimeMinutes: 3,
    content: [
      'You spend a third of your life sleeping, and what your face does during that time matters enormously. If you mouth breathe during sleep (and most people do without knowing it), you\'re undoing hours of conscious mewing practice.',
      'Mouth taping is the simplest intervention: a small piece of surgical tape across your lips forces nasal breathing all night. It sounds scary but becomes comfortable within a few nights. Start with 30 minutes while watching TV before committing to full-night taping.',
      'Sleep position matters too. Side sleeping compresses one side of your face against the pillow for hours. Back sleeping is ideal for facial symmetry, though it\'s the hardest position to maintain. If you must side sleep, alternate sides.',
      'Your pillow height affects your cervical spine position. Too high pushes your head forward (mimicking forward head posture). Too flat can hyperextend your neck. A contoured cervical pillow that supports the natural curve of your neck is ideal.',
      'The overnight period is when most bone remodeling happens (growth hormone peaks during deep sleep). If your tongue is on your palate, your mouth is closed, your head is in neutral position, and you\'re breathing through your nose — you\'re making progress for 8 hours without any effort. That\'s the power of getting your sleep setup right.',
    ],
    relatedTechniques: ['mouth_taping', 'nasal_breathing', 'mckenzie_chin_tuck'],
  },
  {
    id: 'diet_and_face',
    title: 'Hard Foods & Facial Structure',
    subtitle: 'Your ancestors didn\'t need braces',
    emoji: '🥩',
    category: 'lifestyle',
    readTimeMinutes: 3,
    content: [
      'Here\'s a fact that should bother you: ancient humans almost never had crooked teeth. Studies of pre-agricultural skulls show wide dental arches, all 32 teeth fitting perfectly, and strong forward-grown jaws. Modern humans? 75% of us need orthodontic work.',
      'What changed wasn\'t genetics — it was diet. Modern processed food requires almost no chewing. Think about your last meal: how many chews per bite? Probably 5-10. Your ancestors chewing raw meat, tough roots, and unprocessed grains were doing 30-40 chews per bite, for hours per day.',
      'That mechanical loading is what develops the jaws. Kids who eat hard foods develop wider palates and more forward-grown faces. This is documented in studies comparing traditional diets (Aboriginal Australian, Inuit, pre-contact Native American) to modern Western diets.',
      'What you can do now: incorporate harder foods into your diet. Raw carrots, tough meats, hard bread, nuts, dried fruits. Chew thoroughly — 30 chews per bite minimum. This alone adds hundreds of chewing reps per day that your face is currently missing.',
      'This doesn\'t replace targeted exercises (you can\'t out-chew a mouth breathing habit), but it\'s a free, passive addition to your protocol. Every meal becomes a training session. Your great-grandparents didn\'t need a jaw exercise app — they just ate real food.',
    ],
    relatedTechniques: ['bilateral_chewing', 'progressive_chewing'],
  },
];

export const learnArticles: LearnArticle[] = [
  ...coreArticles,
  ...skincareArticles,
  ...bodyCompArticles,
  ...hairArticles,
  ...sleepArticles,
  ...supplementArticles,
  ...stretchingArticles,
  ...teethArticles,
  ...mentalArticles,
];

export const getArticlesByCategory = (cat: LearnArticle['category']): LearnArticle[] =>
  learnArticles.filter((a) => a.category === cat);

export const getArticleById = (id: string): LearnArticle | undefined =>
  learnArticles.find((a) => a.id === id);
