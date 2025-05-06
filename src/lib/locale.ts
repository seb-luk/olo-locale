import { OloIdentifier, OloIdSet, OloIdSyntax, OloUri } from 'olo-id';
import { DefaultLanguageLocale, DefaultLocale, DefaultRegionLocale } from '../config/index.ts';
import { Language, LocaleCode, Region, isLanguage, isRegion } from '../types/index.ts';

new OloIdSyntax().setSyntaxes([['locale'], ['language', 'region']]);

/**
 * Defines the possible parameters for constructing a `Locale` instance.
 * All properties are optional and allow for flexible initialization.
 */
export type LocaleParameter = {
  /**
   * The full locale code string (e.g., 'en-US', 'de-DE').
   * If provided, language and region might be derived from it.
   */
  locale?: LocaleCode,

  /**
   * The language code (e.g., 'en', 'de').
   * If provided without region, the region might be derived using `DefaultLanguageLocale`.
   */
  language?: Language,

  /**
   * The region code (e.g., 'US', 'DE').
   * If provided without language, the language might be derived using `DefaultRegionLocale`.
   */
  region?: Region,

  /**
   * An optional list of related or fallback locale codes associated with this locale context.
   * The primary locale derived during construction will be automatically prepended if not already present.
   */
  availableLocales?: LocaleCode[]
}

/**
 * Represents a specific locale, encapsulating its language, region, and full locale code.
 *
 * Extends `OloIdSet` to leverage structured identifier handling, allowing representation
 * either as a single 'locale' string or as separate 'language' and 'region' parts.
 * Provides methods for initialization from various inputs, validation, comparison,
 * serialization, and finding matches within locale preference lists.
 *
 * @extends {OloIdSet<[['locale'], ['language', 'region']], LocaleCode | Language | Region, '-'>}
 */
export class Locale extends OloIdSet<
  [['locale'], ['language', 'region']],
  LocaleCode | Language | Region,
  '-'
> {
  /**
   * @private
   * Stores a list of related or fallback locale codes.
   * This list is initialized from the `availableLocales` parameter in the constructor,
   * and the primary locale of this instance is always prepended if not already included.
   */
  private availableLocales: LocaleCode[] = [];

  /**
   * @constructor
   * Creates an instance of Locale.
   *
   * Initializes the locale based on the provided input, which can be:
   * - A `LocaleParameter` object containing optional `locale`, `language`, `region`, and `availableLocales`.
   * - Another `Locale` instance (its properties will be used).
   * - A `LocaleCode` string (e.g., 'en-US').
   * - A `Language` string (e.g., 'en'). The region will be derived using `DefaultLanguageLocale` or `DefaultLocale`.
   * - A `Region` string (e.g., 'US'). The language will be derived using `DefaultRegionLocale` or `DefaultLocale`.
   *
   * If no argument is provided, it defaults to using `DefaultLocale`.
   * It performs validation and uses fallback logic based on configuration maps (`DefaultLanguageLocale`, `DefaultRegionLocale`)
   * and the `DefaultLocale` constant to ensure a valid language and region are determined.
   *
   * @param locale - The input to initialize the locale from. Defaults to an empty object, resulting in the use of `DefaultLocale`.
   */
  constructor (locale: LocaleParameter | Locale | LocaleCode | Language | Region = {}) {
    const workingLocale = (typeof locale === 'object' && (locale as Locale)['uri'] !== undefined ? (locale as Locale).toJSON() : locale) as {
      locale?: LocaleCode,
      language?: Language,
      region?: Region,
      availableLocales?: LocaleCode[]
    } | LocaleCode | Language | Region;

    let language, region;

    if (isLanguage(workingLocale)) {
      language = workingLocale;
      region = DefaultLanguageLocale.get(language)?.split('-')[1] as Region ?? DefaultLocale.split('-')[1] as Region;
    } else if (isRegion(workingLocale)) {
      region = workingLocale;
      language = DefaultRegionLocale.get(region)?.split('-')[0] as Language ?? DefaultLocale.split('-')[0] as Language;
    } else {
      language = typeof workingLocale === 'string'
      ? workingLocale.split('-')[0] as Language
      : workingLocale.language
        ?? workingLocale.locale?.split('-')[0] as Language
        ?? DefaultLocale.split('-')[0] as Language;

      language = isLanguage(language) ? language : DefaultLocale.split('-')[0] as Language;

      region = typeof workingLocale === 'string'
        ? workingLocale.split('-')[1] as Region
          ?? (DefaultLanguageLocale.get(language) ?? DefaultLocale).split('-')[1] as Region
        : workingLocale.region
          ?? workingLocale.locale?.split('-')[1] as Region
          ?? (DefaultLanguageLocale.get(language) ?? DefaultLocale).split('-')[1] as Region;

      region = isRegion(region) ? region : (DefaultLanguageLocale.get(language) ?? DefaultLocale).split('-')[1] as Region;
    }

    super({ region, language, locale: `${language}-${region}` as LocaleCode }, { separator: '-' });

    this.availableLocales = typeof workingLocale === 'string' ? [] : workingLocale.availableLocales ?? [];
    if (!this.availableLocales.includes(this.toJSON().locale as LocaleCode)) {
      this.availableLocales.unshift(this.toJSON().locale as LocaleCode);
    }
  }

  /**
   * @override
   * Serializes the Locale instance into a plain JavaScript object.
   * Includes the primary `locale`, `language`, `region`, and the `availableLocales` list.
   *
   * @returns {Required<LocaleParameter>} An object containing all locale properties.
   */
  public override toJSON() {
    return {
      ...super.toJSON() as {
        locale: LocaleCode,
        language: Language,
        region: Region,
      },
      availableLocales: this.availableLocales
    } as Required<LocaleParameter>
  }

  /**
   * @override
   * Returns a string representation of the locale.
   *
   * @param format - Specifies which part of the locale to return.
   *   - 'Locale': Returns the full locale code (e.g., 'en-US'). (Default)
   *   - 'Language': Returns only the language code (e.g., 'en').
   *   - 'Region': Returns only the region code (e.g., 'US').
   *
   * @returns The requested string representation.
   */
  public override toString(format: 'Language' | 'Region' | 'Locale' = 'Locale'): LocaleCode | Region | Language {
    switch (format) {
      case 'Language':
        return this.toJSON().language;
      case 'Region':
        return this.toJSON().region;
      default:
        return this.toJSON().locale as LocaleCode;
    }
  }

  /**
   * @override
   * Checks if this Locale instance is equivalent to a given comparison value.
   *
   * The comparison can be:
   * - A full locale string (e.g., 'en-US').
   * - A language string (e.g., 'en'). Checks against the instance's language.
   * - A region string (e.g., 'US'). Checks against the instance's region.
   * - An `OloIdentifier` or `OloUri` representing a locale.
   *
   * @param comparison - The value to compare against.
   *
   * @returns `true` if the instance matches the comparison value based on locale, language, or region; `false` otherwise.
   */

  public override isSame(comparison: string | OloIdentifier<['locale']> | OloUri<['locale'], LocaleCode | Language | Region>): boolean {
    if (super.isSame(comparison, { syntax: ['locale'] })) {
      return true;
    }

    if (isLanguage(comparison)) {
      return this.toJSON().language === comparison;
    }

    if (isRegion(comparison)) {
      return this.toJSON().region === comparison;
    }

    return false;
  }

  /**
   * Finds the best matching locale from a given request list based on this Locale instance.
   *
   * It iterates through the `request` array and uses the `isSame` method to find the first
   * locale in the list that matches this instance (either by full locale, language, or region).
   *
   * @param request - An ordered array of locale codes representing preferences (e.g., from an HTTP Accept-Language header or user settings).
   * @returns The 1-based index of the first matching locale found in the `request` array,
   *   or `false` if no match is found.
   */
  public isFit(request: LocaleCode[]): number | false {
    const index = request.findIndex(locale => this.isSame(locale));
    return index === -1 ? false : index + 1;
  }
}
