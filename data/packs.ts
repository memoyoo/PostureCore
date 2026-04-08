import type { LearnArticle } from './learn';
import { learnArticles } from './learn';
import { skincareArticles } from './learn-skincare';
import { bodyCompArticles } from './learn-bodycomp';
import { hairArticles } from './learn-hair';
import { sleepArticles } from './learn-sleep';
import { supplementArticles } from './learn-supplements';
import { stretchingArticles } from './learn-stretching';
import { teethArticles } from './learn-teeth';
import { mentalArticles } from './learn-mental';

import type { Technique } from './techniques';
import { techniques } from './techniques';
import { skincareTechniques } from './techniques-skincare';
import { bodyCompTechniques } from './techniques-bodycomp';
import { hairTechniques } from './techniques-hair';
import { sleepTechniques } from './techniques-sleep';
import { supplementTechniques } from './techniques-supplements';
import { stretchingTechniques } from './techniques-stretching';
import { teethTechniques } from './techniques-teeth';
import { mentalTechniques } from './techniques-mental';

export type TechniquePackId =
  | 'core'
  | 'skincare'
  | 'body_comp'
  | 'hair_grooming'
  | 'sleep'
  | 'supplements'
  | 'stretching'
  | 'teeth'
  | 'mental';

export type ArticlePackId =
  | 'core'
  | 'skincare'
  | 'body_comp'
  | 'hair_grooming'
  | 'sleep'
  | 'supplements'
  | 'stretching'
  | 'teeth'
  | 'mental';

const coreTechniqueCategories = new Set([
  'jaw_oral',
  'posture',
  'breathwork',
  'lymphatic',
  'circadian',
  'height',
  'hyoid_neck',
]);

const coreArticleCategories = new Set([
  'foundations',
  'anatomy',
  'science',
  'techniques',
  'lifestyle',
]);

const coreTechniquePack = techniques.filter((t) => coreTechniqueCategories.has(t.category));
const coreArticlePack = learnArticles.filter((a) => coreArticleCategories.has(a.category));

export const techniquePacks: Record<TechniquePackId, Technique[]> = {
  core: coreTechniquePack,
  skincare: skincareTechniques,
  body_comp: bodyCompTechniques,
  hair_grooming: hairTechniques,
  sleep: sleepTechniques,
  supplements: supplementTechniques,
  stretching: stretchingTechniques,
  teeth: teethTechniques,
  mental: mentalTechniques,
};

export const articlePacks: Record<ArticlePackId, LearnArticle[]> = {
  core: coreArticlePack,
  skincare: skincareArticles,
  body_comp: bodyCompArticles,
  hair_grooming: hairArticles,
  sleep: sleepArticles,
  supplements: supplementArticles,
  stretching: stretchingArticles,
  teeth: teethArticles,
  mental: mentalArticles,
};

export const defaultTechniquePackOrder: TechniquePackId[] = [
  'core',
  'skincare',
  'body_comp',
  'hair_grooming',
  'sleep',
  'supplements',
  'stretching',
  'teeth',
  'mental',
];

export const defaultArticlePackOrder: ArticlePackId[] = [
  'core',
  'skincare',
  'body_comp',
  'hair_grooming',
  'sleep',
  'supplements',
  'stretching',
  'teeth',
  'mental',
];

const dedupeById = <T extends { id: string }>(items: T[]): T[] => {
  const seen = new Set<string>();
  const out: T[] = [];

  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }

  return out;
};

export const composeTechniques = (packIds: TechniquePackId[]): Technique[] => {
  const merged: Technique[] = [];
  for (const packId of packIds) merged.push(...techniquePacks[packId]);
  return dedupeById(merged);
};

export const composeArticles = (packIds: ArticlePackId[]): LearnArticle[] => {
  const merged: LearnArticle[] = [];
  for (const packId of packIds) merged.push(...articlePacks[packId]);
  return dedupeById(merged);
};

export const allTechniques = composeTechniques(defaultTechniquePackOrder);
export const allArticles = composeArticles(defaultArticlePackOrder);

export const supplementalTechniques = composeTechniques([
  'skincare',
  'body_comp',
  'hair_grooming',
  'sleep',
  'supplements',
  'stretching',
  'teeth',
  'mental',
]);

export const supplementalArticles = composeArticles([
  'skincare',
  'body_comp',
  'hair_grooming',
  'sleep',
  'supplements',
  'stretching',
  'teeth',
  'mental',
]);
