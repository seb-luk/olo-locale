import { DeclinationItem } from './inflection.types.ts';

/**
 * Defines the signature for a function that compiles a gender-inclusive phrase
 * from separate female and male forms.
 *
 * @param female - The female form of the word or phrase.
 * @param male - The male form of the word or phrase.
 *
 * @returns A combined `DeclinationItem` representing the inclusive form,
 *   or `undefined` if compilation is not possible or applicable.
 */
export type InclusivePhraseCompiler = (
  female: DeclinationItem,
  male: DeclinationItem,
) => DeclinationItem | undefined;

/**
 * Abstract class defining the contract for components that can compile
 * gender-inclusive phrases. Implementations must provide a `gender` method
 * conforming to the `InclusivePhraseCompiler` signature.
 */
export abstract class GenderedPhraseCompiler {
  /**
   * The function responsible for generating the gender-inclusive phrase.
   */
  abstract gender: InclusivePhraseCompiler;
}

/**
 * Defines optional configuration settings for genderer implementations.
 */
export interface GendererOptions {
  /**
   * The separator used when joining parts based on syllable differences
   * (e.g., the ':' in "Lehrer:in").
   */
  genderSyllablesDivider?: string;
  /**
   * The separator used when joining distinct male and female words
   * (e.g., the '/' in "Kollege/Kollegin").
   */
  genderWordDivider?: string
}
