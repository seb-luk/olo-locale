import { DefaultLocale, DefaultLocaleLocale } from '../config/index.ts';
import { ExtendedLocale, LocaleCode } from '../types/index.ts';

/**
 * Represents an ordered list of preferred locales, typically used for content negotiation
 * or defining a fallback sequence for localization.
 *
 * It extends the native `Array` class and automatically populates itself based on
 * input locales, their mapped fallbacks (via `DefaultLocaleLocale`), and the global
 * `DefaultLocale`, ensuring no duplicates and maintaining a preference order.
 *
 * @template Locale - A string type representing the specific locale codes used. Defaults to `LocaleCode`,
 *   but can be extended using `ExtendedLocale<CustomLocale>` if needed.
 * @extends {Array<ExtendedLocale<Locale>>}
 */
export class LocaleRequest<Locale extends string = LocaleCode> extends Array<ExtendedLocale<Locale>> {
  /**
   * Creates an instance of LocaleRequest.
   *
   * Initializes the list with the provided locale(s), their corresponding fallback locales
   * defined in `DefaultLocaleLocale`, and the global `DefaultLocale`. Duplicates are automatically handled.
   * The order reflects the preference: input locales first, then their fallbacks, then the global default.
   *
   * @constructor
   * @param locales - The initial locale(s) to seed the request list. Can be a single locale string,
   *   an array of locale strings, or another `LocaleRequest` instance. Defaults to the global `DefaultLocale`.
   *
   * @example
   * // Default: contains only DefaultLocale (e.g., ['en-US'])
   * const req1 = new LocaleRequest();
   *
   * // Single locale: contains the locale and DefaultLocale (e.g., ['fr-FR', 'en-US'])
   * const req2 = new LocaleRequest('fr-FR');
   *
   * // Single locale with mapping: contains locale, its mapped default, and global default
   * // (e.g., if 'en-GB' maps to 'en-US', result is ['en-GB', 'en-US'])
   * const req3 = new LocaleRequest('en-GB');
   *
   * // Array of locales: processes each, adds fallbacks, adds global default, removes duplicates
   * // (e.g., ['de-AT', 'fr-FR'] might result in ['de-AT', 'de-DE', 'fr-FR', 'en-US'])
   * const req4 = new LocaleRequest(['de-AT', 'fr-FR']);
   *
   * // From another request: copies and processes its elements
   * const req5 = new LocaleRequest(req4); // Results in the same list as req4
   */
  constructor(locales: ExtendedLocale<Locale>[] | ExtendedLocale<Locale> | LocaleRequest<ExtendedLocale<Locale>> = DefaultLocale) {
    super(0);

    const addToLocaleList = (locale?: ExtendedLocale<Locale>): void => {
      if (locale && !this.includes(locale)) {
        this.push(locale);
      }
    }

    (Array.isArray(locales) ? locales : [locales]).forEach((locale) => {
      addToLocaleList(locale);
      addToLocaleList(DefaultLocaleLocale.get(locale as LocaleCode));
    });

    addToLocaleList(DefaultLocale);
  }

  /**
   * @public
   * @override
   * Returns a string representation of the locale request list, with locales
   * joined by a comma and a space.
   *
   * @returns comma-space separated string of the preferred locales.
   *
   * @example
   * const req = new LocaleRequest(['de-DE', 'en-GB']);
   * console.log(req.toString()); // Output: "de-DE, en-GB, en-US" (assuming en-US is DefaultLocale)
   */
  public override toString() {
    return this.join(', ');
  }

  /**
   * Defines the default primitive value conversion for the LocaleRequest instance.
   * Delegates to the `toString()` method. Used in contexts like string concatenation.
   *
   * @returns The string representation of the locale list.
   */
  [Symbol.toPrimitive]() { return this.toString(); }

  /**
   * Checks an array of available locales against this preferred locale list (`LocaleRequest`)
   * and determines the best fit based on the preference order.
   *
   * It finds the first locale in the `availableLocales` array that is also present
   * in this `LocaleRequest` instance.
   *
   * @param availableLocales - An array of locales that are available (e.g., supported by the system or content).
   *
   * @returns The 1-based index of the first matching locale found within the `availableLocales` array,
   *   indicating the best fit according to the preference order defined by this `LocaleRequest`. Returns `false` if none
   *   of the available locales match any preferred locale in this list.
   *
   * @example
   * const preferred = new LocaleRequest(['de-DE', 'en-GB']); // Prefers de-DE, then en-GB, then en-US (default)
   * const available1 = ['en-GB', 'fr-FR', 'de-DE'];
   * const available2 = ['ja-JP', 'fr-FR'];
   * const available3 = ['en-US', 'ja-JP'];
   *
   * console.log(preferred.isFit(available1)); // Output: 1 (finds 'en-GB' at index 0 in available1)
   * console.log(preferred.isFit(available2)); // Output: false (no matches)
   * console.log(preferred.isFit(available3)); // Output: 1 (finds 'en-US' at index 0 in available3)
   */
  public isFit(locale: ExtendedLocale<Locale>[]): number | false {
    const index = locale.findIndex(locale => this.includes(locale));
    return index === -1 ? false : index + 1;
  }
}
