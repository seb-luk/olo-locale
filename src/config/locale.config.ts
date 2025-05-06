import { Language, LocaleCode, Region } from '../types/index.ts';

/**
 * Defines a mapping from specific locale codes (`LocaleCode`) to their corresponding
 * default or preferred locale code.
 *
 * This map is used to determine a fallback or base locale when dealing with regional variations.
 * For example, it might specify that content for `en-US` should fall back to `en-GB` if
 * `en-US` specific content isn't available, or that `de-AT` and `de-CH` should use `de-DE`
 * as their base.
 *
 * - `en-GB` maps to `en-GB` (base English locale)
 * - `en-US` maps to `en-GB`
 * - `de-AT` maps to `de-DE`
 * - `de-CH` maps to `de-DE`
 * - `de-DE` maps to `de-DE` (base German locale)
 */
export const DefaultLocaleLocale: Map<LocaleCode, LocaleCode> = new Map([
  [LocaleCode.enGB, LocaleCode.enGB],
  [LocaleCode.enUS, LocaleCode.enGB],
  [LocaleCode.deAT, LocaleCode.deDE],
  [LocaleCode.deCH, LocaleCode.deDE],
  [LocaleCode.deDE, LocaleCode.deDE],
]);

/**
 * Defines the default `LocaleCode` to be used for a given `Language`.
 *
 * This map provides a standard locale when only the language is specified.
 * For example, if the language is 'en', the default locale might be 'en-GB'.
 *
 * - `en` maps to `en-GB`
 * - `de` maps to `de-DE`
 */
export const DefaultLanguageLocale: Map<Language, LocaleCode> = new Map([
  [Language.en, LocaleCode.enGB],
  [Language.de, LocaleCode.deDE],
]);

/**
 * Defines the default `LocaleCode` to be used for a given `Region`.
 *
 * This map provides a standard locale when only the region is specified.
 * For example, if the region is 'AT' (Austria), the default locale might be 'de-DE'.
 *
 * - `DE` maps to `de-DE`
 * - `AT` maps to `de-DE`
 * - `CH` maps to `de-DE`
 * - `GB` maps to `en-GB`
 * - `US` maps to `en-GB`
 */
export const DefaultRegionLocale: Map<Region, LocaleCode> = new Map([
  [Region.de, LocaleCode.deDE],
  [Region.at, LocaleCode.deDE],
  [Region.ch, LocaleCode.deDE],
  [Region.gb, LocaleCode.enGB],
  [Region.us, LocaleCode.enGB],
]);

/**
 * Specifies the overall default `LocaleCode` for the application or library.
 *
 * This locale is used as a fallback when no specific locale can be determined
 * from the context or user preferences.
 *
 * @default LocaleCode.enGB ('en-GB')
 */
export const DefaultLocale: LocaleCode = LocaleCode.enGB;
