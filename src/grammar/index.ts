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
  isWordClass,
  Modus,
  Nonfinity,
  Numerus,
  Person,
  Tempus,
  Voice,
  WordClass,
} from './categories.js';
export { conjugate, type DeclineRequest, decline } from './decline.js';
export { type GenderOptions, genderInclusive } from './gender.js';
export { type Reduced, reduceInflection } from './inflection.js';
export { type Noun, nounDeclination } from './noun.js';
export { numerusFor } from './numerus.js';
export type { Conjugation, Declination, Inflection, InflectionRequest, WordForm, WordPart } from './types.js';
