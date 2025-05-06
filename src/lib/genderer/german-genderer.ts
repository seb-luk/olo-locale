import { DeclinationItem, GendererOptions, Genus } from '../../types/index.ts';
import { GENDER_SYLLABLES_DIVIDER, GENDER_WORD_DIVIDER } from '../../config/index.ts';

import { Genderer } from './genderer.ts';

/**
 * Provides gender-inclusive phrase generation logic specific to the German language.
 *
 * This class extends the base `Genderer` and implements the `gender` method
 * using German-specific rules for combining male and female forms. It utilizes
 * configurable separators for word-level joining (e.g., "Kollege/Kollegin") and
 * syllable-level joining (e.g., "Lehrer:in").
 *
 * The separators can be configured globally using the static `setGenderDividers` method
 * or per instance via the constructor options.
 *
 * @extends Genderer
 */
export class GermanGenderer extends Genderer {
  /**
   * @private
   * @static
   * The character or string used to separate the common root from the gender-specific
   * suffix when creating a gender-inclusive term by adding a suffix (e.g., "Lehrer:in").
   * Defaults to the value of `GENDER_SYLLABLES_DIVIDER`.
   *
   * @default GENDER_SYLLABLES_DIVIDER (':')
   */
  private static genderSyllablesDivider: string = GENDER_SYLLABLES_DIVIDER;

  /**
   * @private
   * @static
   * The character or string used to separate distinct male and female words
   * when creating a gender-inclusive term (e.g., "Kollege/Kollegin").
   * Defaults to the value of `GENDER_WORD_DIVIDER`.
   *
   * @default GENDER_WORD_DIVIDER ('/')
   */
  private static genderWordDivider: string = GENDER_WORD_DIVIDER;

  /**
   * @constructor
   * Creates an instance of GermanGenderer.
   * Initializes the genderer and sets the static gender dividers based on the provided options,
   * falling back to the current static values or default configuration values if options are not provided.
   *

   * @param options - Optional configuration for gender dividers.
   * @param options.genderSyllablesDivider - Custom separator for syllable-based gendering.
   * @param options.genderWordDivider - Custom separator for word-based gendering.
   */
  constructor(options: GendererOptions = {}) {
    super();

    GermanGenderer.setGenderDividers(options);
  }

  /**
   * @public
   * @static
   * Sets or retrieves the static gender dividers used by all `GermanGenderer` instances.
   * If options are provided, it updates the static dividers. If no options are provided,
   * it returns the currently set static dividers.
   *
   * @param options - Optional configuration object.
   * @param options.genderSyllablesDivider - The separator for syllable gendering (e.g., ':').
   * @param options.genderWordDivider - The separator for word gendering (e.g., '/').
   *
   * @returns The currently configured gender dividers after applying any updates.
   *
   * @example
   * // Set custom dividers
   * GermanGenderer.setGenderDividers({ genderSyllablesDivider: '*', genderWordDivider: '|' });
   *
   * // Get current dividers
   * const currentDividers = GermanGenderer.setGenderDividers(); // { genderSyllablesDivider: '*', genderWordDivider: '|' }
   */
  public static setGenderDividers({ genderSyllablesDivider, genderWordDivider }: GendererOptions = {}): GendererOptions {
    GermanGenderer.genderSyllablesDivider = genderSyllablesDivider ?? GermanGenderer.genderSyllablesDivider;
    GermanGenderer.genderWordDivider = genderWordDivider ?? GermanGenderer.genderWordDivider;

    return {
      genderSyllablesDivider: GermanGenderer.genderSyllablesDivider,
      genderWordDivider: GermanGenderer.genderWordDivider
    };
  }

  /**
   * @private
   * @static
   * Determines if one word form is a prefix of the other, indicating a potential
   * base for suffix addition.
   *
   * - If `male` starts with `female`, it suggests the female form is the base (`Genus.femininum`).
   * - If `female` starts with `male`, it suggests the male form is the base (`Genus.masculinum`).
   * - Otherwise, returns `false`, indicating word-level joining is likely needed.
   *
   * @param female - The female word form.
   * @param male - The male word form.
   *
   * @returns The determined base gender or `false`.
   */
  private static getFirstGender(female: string, male: string): Genus | false {
    return male.startsWith(female) ? Genus.femininum : female.startsWith(male) ? Genus.masculinum : false;
  }

  /**
   * @private
   * @static
   * Compiles a single gender-inclusive string item (like a noun or determiner)
   * based on the determined `firstGender`.
   *
   * - If `firstGender` is `Genus.femininum`, appends the male suffix using `genderSyllablesDivider`.
   * - If `firstGender` is `Genus.masculinum`, appends the female suffix using `genderSyllablesDivider`.
   * - If `firstGender` is `false`, joins the male and female forms using `genderWordDivider`.
   *
   * @param female - The female string part.
   * @param male - The male string part.
   * @param firstGender - The determined base gender or `false`.
   *
   * @returns The compiled gender-inclusive string.
   */
  private static compileGenderedDeclinationItem(female: string, male: string, firstGender: Genus | false): string {
    switch (firstGender) {
      case Genus.femininum:
        return `${female}${GermanGenderer.genderSyllablesDivider}${male.substring(female.length)}`;
      case Genus.masculinum:
        return `${male}${GermanGenderer.genderSyllablesDivider}${female.substring(male.length)}`;
      default:
        return `${male}${GermanGenderer.genderWordDivider}${female}`;
    }
  };

  /**
   * @private
   * @static
   * Compiles the noun part of a `DeclinationItem` into a gender-inclusive string.
   * Handles both simple string nouns and nouns represented as arrays of strings (e.g., for compound words).
   *
   * If the input nouns are arrays, it iterates through the parts, identifies the first differing part
   * to determine the overall `firstGender` for the compilation strategy, and then compiles each part accordingly,
   * joining them back together.
   *
   * @param female - The female noun form (string or array).
   * @param male - The male noun form (string or array).
   *
   * @returns An object containing the compiled `noun` string and the `firstGender` determined during compilation.
   */
  private static compileGenderedNoun(
    female: string | string[],
    male: string | string[],
  ): { noun: string; firstGender: Genus | false } {
    let firstGender: Genus | false | undefined = undefined;
    let noun: string;
    if (typeof male === 'string' && typeof female === 'string') {
      firstGender = GermanGenderer.getFirstGender(female, male);
      noun = GermanGenderer.compileGenderedDeclinationItem(female, male, firstGender);
    } else {
      noun = (female as string[])
        .map((phrase, index) => {
          if (phrase === (male as string[])[index]) {
            return phrase;
          }
          firstGender = firstGender ?? this.getFirstGender(phrase, (male as string[])[index] ?? '');
          return GermanGenderer.compileGenderedDeclinationItem(phrase, (male as string[])[index] ?? '', firstGender);
        })
        .join('');
    }

    return { firstGender: firstGender as Genus | false, noun };
  }

  /**
   * @public
   * @override
   * Generates a gender-inclusive German term from female and male `DeclinationItem` forms.
   *
   * Overrides the base `gender` method. It first checks if the input items have compatible
   * structures using `compareStructure`. If compatible, it compiles the noun part (which might be
   * at index 0 or 1) using `compileGenderedNoun`. If a determiner is present (item length > 1),
   * it compiles the determiner using `compileGenderedDeclinationItem` (always using the word divider).
   * Finally, it returns the combined `DeclinationItem`.
   *
   * @param female - The female form (e.g., `['die', 'Lehrerin']` or `['Kollegin']`).
   * @param male - The male form (e.g., `['der', 'Lehrer']` or `['Kollege']`).
   *
   * @returns A new `DeclinationItem` representing the gender-inclusive term
   *   (e.g., `['der/die', 'Lehrer:in']` or `['Kollege/Kollegin']`), or `undefined` if structures are incompatible.
   */
  public override gender(female: DeclinationItem, male: DeclinationItem): DeclinationItem | undefined {
    if (!GermanGenderer.compareStructure(female, male)) {
      return undefined;
    }

    const noun = GermanGenderer.compileGenderedNoun(female[1] ?? female[0], male[1] ?? male[0]);
    if (female.length > 1) {
      const determiner = GermanGenderer.compileGenderedDeclinationItem(female[0] as string, male[0] as string, false);
      return [determiner, noun.noun];
    }
    return [noun.noun];
  }
}
