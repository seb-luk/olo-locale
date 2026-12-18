import type { Numerus } from './categories.js';
import { reduceInflection } from './inflection.js';

const NUMERUS_OF_PLURAL_CATEGORY: Readonly<Record<Intl.LDMLPluralRule, Numerus>> = {
  zero: 'plural',
  one: 'singular',
  two: 'dual',
  few: 'paucal',
  many: 'plural',
  other: 'plural',
};

/**
 * The numerus of a count in a language, through `Intl.PluralRules`, reduced to the forms the language has.
 * `language` may be a language or a tag. Throws a `RangeError` if it isn't a valid tag.
 *
 * @example
 * numerusFor('de', 1); // 'singular'
 * numerusFor('de', 0); // 'plural'
 * numerusFor('fr', 0); // 'singular'
 */
export function numerusFor(language: string, count: number): Numerus {
  const numerus = NUMERUS_OF_PLURAL_CATEGORY[new Intl.PluralRules(language).select(count)];
  return reduceInflection(language, { numerus }).numerus;
}
