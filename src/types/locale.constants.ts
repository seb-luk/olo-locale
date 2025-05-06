/**
 * Type guard function to check if a given value is a valid `Language` enum member.
 *
 * @param obj - The value to check.
 * @returns `true` if the value is a member of the `Language` enum, `false` otherwise.
 */
export const isLanguage = (obj: any): obj is Language => obj != null && Object.values(Language).includes(obj);

/**
 * Defines the supported language codes.
 * Uses lowercase ISO 639-1 codes.
 */
export enum Language {
  /** English */
  en = 'en',
  /** German */
  de = 'de',
}

/**
 * Type guard function to check if a given value is a valid `Region` enum member.
 *
 * @param obj - The value to check.
 * @returns `true` if the value is a member of the `Region` enum, `false` otherwise.
 */
export const isRegion = (obj: any): obj is Region => obj != null && Object.values(Region).includes(obj);

/**
 * Defines the supported region codes.
 * Uses uppercase ISO 3166-1 alpha-2 codes.
 */
export enum Region {
  /** Germany */
  de = 'DE',
  /** Austria */
  at = 'AT',
  /** Switzerland */
  ch = 'CH',
  /** United Kingdom */
  gb = 'GB',
  /** United States */
  us = 'US',
}

/**
 * Defines the supported locale codes, constructed by combining `Language` and `Region` codes.
 * Follows the format `language-REGION`.
 */
export enum LocaleCode {
  /** English - United Kingdom */
  enGB = `${Language.en}-${Region.gb}`,
  /** English - United States */
  enUS = `${Language.en}-${Region.us}`,
  /** German - Germany */
  deDE = `${Language.de}-${Region.de}`,
  /** German - Austria */
  deAT = `${Language.de}-${Region.at}`,
  /** German - Switzerland */
  deCH = `${Language.de}-${Region.ch}`,
}
