import { LocaleCode } from './locale.constants.ts';

/**
 * Represents a locale identifier that can either be one of the standard `LocaleCode` enum members
 * or a custom string literal provided via the generic `Locale` parameter.
 * This allows for extending the set of recognized locales beyond the predefined ones.
 *
 * @template Locale - A string literal type representing custom locale codes. Defaults to `LocaleCode`,
 *   meaning if no custom type is provided, `ExtendedLocale` is equivalent to `LocaleCode`.
 */
export type ExtendedLocale<Locale extends string = LocaleCode> = LocaleCode | Locale;
