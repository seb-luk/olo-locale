import { DeclinationItem, GenderedPhraseCompiler } from '../../types/index.ts';

/**
 * Abstract base class for generating gender-inclusive phrases or terms.
 *
 * This class provides a common structure and utility methods for language-specific
 * genderer implementations. Subclasses should override the `gender` method
 * to provide the actual logic for combining female and male forms.
 *
 * @implements {GenderedPhraseCompiler}
 */
export class Genderer implements GenderedPhraseCompiler {
  /**
   * Compares the structural shape of two declination items.
   *
   * A `DeclinationItem` represents a word or phrase, potentially split into a determiner
   * and a noun part, where each part can be a string or an array of strings.
   * This method checks if two items have the same number of parts and if the corresponding
   * parts have the same type (string vs. array) and, if arrays, the same length.
   * It does *not* compare the actual string content.
   *
   * This is useful for ensuring that female and male forms have compatible structures
   * before attempting to combine them.
   *
   * @protected
   * @static
   * @param {DeclinationItem} item1 - The first declination item.
   * @param {DeclinationItem} item2 - The second declination item.
   * @returns {boolean} `true` if the structures match, `false` otherwise.
   *
   * @example
   * // Matching structures
   * compareStructure(['der', 'Lehrer'], ['die', 'Lehrerin']); // true
   * compareStructure([['Künstler', 'kollektiv']], [['Künstlerinnen', 'kollektiv']]); // true
   * compareStructure(['Mann'], ['Frau']); // true
   *
   * // Non-matching structures
   * compareStructure(['der', 'Lehrer'], ['Lehrerin']); // false (different lengths)
   * compareStructure(['Lehrer'], [['Lehr', 'er']]); // false (different types at index 0)
   * compareStructure([['a', 'b']], [['c', 'd', 'e']]); // false (different array lengths at index 0)
   * compareStructure(['der', ['a', 'b']], ['die', ['c', 'd', 'e']]); // false (different array lengths at index 1)
   */
  protected static compareStructure = (item1: DeclinationItem, item2: DeclinationItem): boolean => {
    if (item1.length !== item2.length) {
      return false;
    }

    if (typeof item1[0] !== typeof item2[0] || (Array.isArray(item1[0]) && item1[0].length !== item2[0].length)) {
      return false;
    }

    if (item1.length === 1) {
      return true;
    }

    if (typeof item1[1] !== typeof item2[1] || (Array.isArray(item1[1]) && item1[1].length !== item2[1]?.length)) {
      return false;
    }

    return true;
  }

  /**
   * Generates a gender-inclusive term from female and male forms.
   *
   * This is the core method to be implemented by language-specific subclasses.
   * The base implementation always returns `undefined`. Subclasses should provide
   * logic to combine the `female` and `male` `DeclinationItem`s according to the
   * specific language rules and configured separators (like '/' or ':').
   *
   * Implementations should typically first use `compareStructure` to ensure the
   * inputs are compatible before proceeding.
   *
   * @param female - The female form of the word/phrase.
   * @param male - The male form of the word/phrase.
   *
   * @returns A new `DeclinationItem` representing the
   *   gender-inclusive term, or `undefined` if the combination is not possible
   *   (e.g., due to incompatible structures or base implementation).
   */
  public gender(female: DeclinationItem, male: DeclinationItem): DeclinationItem | undefined {
    return undefined;
  }
}
