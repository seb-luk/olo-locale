import { Language, LanguageConfiguration, LocaleCode } from '../types/index.ts';

/**
 * Expands a map keyed by `Language` enum values to a map keyed by `LocaleCode` enum values.
 *
 * This function takes an object where keys are language codes (e.g., 'en', 'de') and values
 * are some content (`LangContent`). It returns a new object where keys are specific locale codes
 * (e.g., 'en-GB', 'en-US', 'de-DE', 'de-AT', 'de-CH') and the values are the corresponding
 * content from the input map based on the language part of the locale code.
 *
 * Currently, it maps:
 * - 'en' content to 'en-GB' and 'en-US' locales.
 * - 'de' content to 'de-DE', 'de-AT', and 'de-CH' locales.
 *
 * @template LangContent - The type of the content associated with each language.
 * @param languageMap - An object mapping `Language` enum values to `LangContent`.
 * @returns An object mapping `LocaleCode` enum values to the corresponding `LangContent`.
 *
 * @example
 * const names = {
 *   [Language.en]: 'English Name',
 *   [Language.de]: 'Deutscher Name'
 * };
 * const localeNames = expandLanguageToLocaleMap(names);
 * // localeNames will be:
 * // {
 * //   'en-GB': 'English Name',
 * //   'en-US': 'English Name',
 * //   'de-DE': 'Deutscher Name',
 * //   'de-AT': 'Deutscher Name',
 * //   'de-CH': 'Deutscher Name'
 * // }
 */
export const expandLanguageToLocaleMap = <LangContent>(languageMap: { [key in Language]: LangContent }): { [key in LocaleCode]: LangContent } => ({
  [LocaleCode.enGB]: languageMap[Language.en],
  [LocaleCode.enUS]: languageMap[Language.en],
  [LocaleCode.deAT]: languageMap[Language.de],
  [LocaleCode.deCH]: languageMap[Language.de],
  [LocaleCode.deDE]: languageMap[Language.de],
});

/**
 * Provides Elasticsearch configuration settings specific to each supported locale.
 *
 * This configuration object is generated using `expandLanguageToLocaleMap` based on
 * language-specific settings defined in `LanguageConfiguration`. It includes details
 * like the language code, human-readable name, custom analyzer name, analyzer settings
 * (tokenizer, filters), and definitions for custom token filters (e.g., stop words, stemmers).
 *
 * This map allows easy lookup of Elasticsearch settings required for indexing and searching
 * text content associated with a specific locale.
 */
export const LanguageElasticConfiguration = expandLanguageToLocaleMap<LanguageConfiguration>({
  [Language.en]: {
    code: Language.en,
    name: 'English',
    analyzer: 'custom_english',
    analyzerSettings: {
      type: 'custom',
      tokenizer: 'standard',
      filter: ['english_possessive_stemmer', 'lowercase', 'english_stop', 'english_stemmer', 'asciifolding_preserve'],
    },
    customTokenFilter: {
      english_stop: {
        type: 'stop',
        stopwords: '_english_',
      },
      english_stemmer: {
        type: 'stemmer',
        language: 'english',
      },
      english_possessive_stemmer: {
        type: 'stemmer',
        language: 'possessive_english',
      },
      asciifolding_preserve: {
        type: 'asciifolding',
        preserve_original: true,
      },
    },
  },
  [Language.de]: {
    code: Language.de,
    name: 'Deutsch',
    analyzer: 'custom_german',
    analyzerSettings: {
      type: 'custom',
      tokenizer: 'standard',
      filter: ['lowercase', 'german_stop', 'german_normalization', 'german_stemmer', 'asciifolding_preserve'],
    },
    customTokenFilter: {
      german_stop: {
        type: 'stop',
        stopwords: '_german_',
      },
      german_stemmer: {
        type: 'stemmer',
        language: 'light_german',
      },
      asciifolding_preserve: {
        type: 'asciifolding',
        preserve_original: true,
      },
    },
  },
});

