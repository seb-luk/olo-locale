import { ruleLanguage } from './inflection.js';
import type { WordForm, WordPart } from './types.js';

/** The dividers of a gender-inclusive form. */
export interface GenderOptions {
  /** Divides a word from the added ending, such as `:` in `Lehrer:in`. The default is `:`. */
  readonly suffixDivider?: string;
  /** Divides two whole words, such as `/` in `Arzt/Ärztin`. The default is `/`. */
  readonly wordDivider?: string;
}

/** How a female and a male word are joined: one of them is the start of the other, or they are different words. */
type Strategy = 'female-first' | 'male-first' | 'words';

const strategyOf = (female: string, male: string): Strategy =>
  female !== '' && male.startsWith(female)
    ? 'female-first'
    : male !== '' && female.startsWith(male)
      ? 'male-first'
      : 'words';

function join(female: string, male: string, strategy: Strategy, suffix: string, word: string): string {
  if (female === male) {
    return male;
  }
  // The strategy may come from another part of a compound word, so check that it fits this part.
  if (strategy === 'female-first' && strategyOf(female, male) === 'female-first') {
    return `${female}${suffix}${male.slice(female.length)}`;
  }
  if (strategy === 'male-first' && strategyOf(female, male) === 'male-first') {
    return `${male}${suffix}${female.slice(male.length)}`;
  }
  return `${male}${word}${female}`;
}

function joinNoun(female: WordPart, male: WordPart, suffix: string, word: string): string {
  if (typeof female === 'string' && typeof male === 'string') {
    return join(female, male, strategyOf(female, male), suffix, word);
  }
  const femaleParts = typeof female === 'string' ? [female] : female;
  const maleParts = typeof male === 'string' ? [male] : male;
  // The first part that differs decides how the other parts are joined.
  const index = femaleParts.findIndex((part, i) => part !== maleParts[i]);
  const strategy = index === -1 ? 'words' : strategyOf(femaleParts[index], maleParts[index]);
  return femaleParts.map((part, i) => join(part, maleParts[i], strategy, suffix, word)).join('');
}

const isSameShape = (a: WordPart, b: WordPart): boolean =>
  typeof a === 'string' ? typeof b === 'string' : typeof b !== 'string' && a.length === b.length;

/**
 * A gender-inclusive form, built from a female and a male form, or `undefined`.
 * It is `undefined` for a language without rules, which is every language but German,
 * and if the two forms don't have the same structure.
 * `language` may be a language or a tag.
 *
 * @example
 * genderInclusive('de', ['die', 'Lehrerin'], ['der', 'Lehrer']); // ['der/die', 'Lehrer:in']
 * genderInclusive('de', ['Ärztin'], ['Arzt']); // ['Arzt/Ärztin']
 * genderInclusive('de', ['Lehrerin'], ['Lehrer'], { suffixDivider: '*' }); // ['Lehrer*in']
 */
export function genderInclusive(
  language: string,
  female: WordForm,
  male: WordForm,
  { suffixDivider = ':', wordDivider = '/' }: GenderOptions = {},
): WordForm | undefined {
  if (ruleLanguage(language) !== 'de' || female.length !== male.length) {
    return undefined;
  }
  if (female.length === 1 && male.length === 1) {
    return isSameShape(female[0], male[0]) ? [joinNoun(female[0], male[0], suffixDivider, wordDivider)] : undefined;
  }
  if (female.length === 2 && male.length === 2 && isSameShape(female[1], male[1])) {
    return [
      join(female[0], male[0], 'words', suffixDivider, wordDivider),
      joinNoun(female[1], male[1], suffixDivider, wordDivider),
    ];
  }
  return undefined;
}
