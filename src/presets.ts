/**
 * The locales of the old `olo-locale` 0.1: English and German in five regions, with `en-GB` as default.
 * Pass it to `defineLocales` as it is, or change it.
 *
 * @example
 * class AppLocale extends defineLocales({ ...oloteoLocales, default: 'de-DE' }) {}
 */
export const oloteoLocales = {
  supported: ['en-GB', 'en-US', 'de-DE', 'de-AT', 'de-CH'],
  default: 'en-GB',
  fallbacks: { 'en-US': 'en-GB', 'de-AT': 'de-DE', 'de-CH': 'de-DE' },
} as const;
