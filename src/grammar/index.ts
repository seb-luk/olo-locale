export {
  Aspect,
  Casus,
  Genus,
  isAspect,
  isCasus,
  isGenus,
  isModus,
  isNonfinity,
  isNumerus,
  isPerson,
  isTempus,
  isVoice,
  Modus,
  Nonfinity,
  Numerus,
  Person,
  Tempus,
  Voice,
} from './categories.js';
export { conjugate, type DeclineRequest, decline } from './decline.js';
export { type GenderOptions, genderInclusive } from './gender.js';
export { type Reduced, reduceInflection } from './inflection.js';
export { numerusFor } from './numerus.js';
export type { Conjugation, Declination, Inflection, InflectionRequest, WordForm, WordPart } from './types.js';
