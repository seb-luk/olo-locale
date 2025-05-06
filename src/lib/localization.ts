import { DefaultLocale, DefaultLocaleLocale } from '../config/index.ts';
import { EnglishGenderer, Genderer, GermanGenderer } from './genderer/index.ts';
import { Language, LocaleCode, Region } from '../types/index.ts';

/**
 * Provides static utility methods for handling localization tasks,
 * such as locale conversion, mapping content based on language or region,
 * and retrieving language-specific genderer instances.
 */
export class Localization {
  /**
   * @private
   * @static
   * A map associating each `LocaleCode` with its corresponding `Genderer` instance.
   * This map is pre-computed using `expandLanguageToLocaleMap` based on the
   * language part of the locale.
   */
  private static genderer = Localization.expandLanguageToLocaleMap<Genderer>({
    [Language.de]: new GermanGenderer(),
    [Language.en]: new EnglishGenderer(),
  });

  /**
   * @static
   * Extracts the language part from a given locale code.
   * If no locale is provided, it uses the `DefaultLocale`.
   *
   * @param locale - The locale code (e.g., 'en-US').
   *
   * @returns The language code (e.g., 'en').
   */
  public static convertLocaleToLanguage(locale?: LocaleCode): Language {
    return (locale ?? DefaultLocale).split('-')[0] as Language;
  }

  /**
   * @static
   * Extracts the region part from a given locale code.
   * If no locale is provided, it uses the `DefaultLocale`.
   *
   * @param locale - The locale code (e.g., 'en-US').
   *
   * @returns The region code (e.g., 'US').
   */
  public static convertLocaleToRegion(locale?: LocaleCode): Region {
    return (locale ?? DefaultLocale).split('-')[1] as Region;
  }

  /**
   * @static
   * Expands a map keyed by `Language` to a map keyed by `LocaleCode`.
   * For each `LocaleCode`, it determines the corresponding language (considering the `DefaultLocaleLocale` mapping)
   * and assigns the content associated with that language from the input map.
   *
   *
   * @template LangContent - The type of content associated with each language.
   *
   * @param languageMap - An object mapping language codes to content.
   *
   * @returns An object mapping locale codes to the corresponding language content.
   */
  public static expandLanguageToLocaleMap<LangContent>(languageMap: { [key in Language]: LangContent }): { [key in LocaleCode]: LangContent } {
    return Object.values(LocaleCode).reduce(
      (map, locale) => {
        const effectiveLocale = DefaultLocaleLocale.get(locale) ?? locale;
        const language = this.convertLocaleToLanguage(effectiveLocale);
        map[locale] = languageMap[language];
        return map;
      },
      {} as { [key in LocaleCode]: LangContent },
    );
  }

  /**
   * Expands a map keyed by `Region` to a map keyed by `LocaleCode`.
   * For each `LocaleCode`, it determines the corresponding region (considering the `DefaultLocaleLocale` mapping)
   * and assigns the content associated with that region from the input map.
   *
   * @template RegContent - The type of content associated with each region.
   *
   * @param regionMap - An object mapping region codes to content.
   *
   * @returns An object mapping locale codes to the corresponding region content.
   */
  public static expandRegionToLocaleMap<RegContent>(regionMap: { [key in Region]: RegContent }): { [key in LocaleCode]: RegContent } {
    return Object.values(LocaleCode).reduce(
      (map, locale) => {
        const effectiveLocale = DefaultLocaleLocale.get(locale) ?? locale;
        const region = this.convertLocaleToRegion(effectiveLocale);
        map[locale] = regionMap[region];
        return map;
      },
      {} as { [key in LocaleCode]: RegContent },
    );
  }

  /**
   * @static
   * Retrieves the appropriate `Genderer` instance for a given locale code.
   * It uses the pre-computed `genderer` map.
   *
   * @param locale - The locale code for which to get the genderer.
   *
   * @returns The `Genderer` instance associated with the locale's language.
   */
  public static getGenderer(locale: LocaleCode): Genderer {
    return Localization.genderer[locale] ?? Localization.genderer[DefaultLocale];
  }
}
