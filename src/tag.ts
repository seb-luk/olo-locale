/**
 * A BCP 47 tag in canonical form, or `undefined` if the input isn't a valid tag.
 * Case doesn't matter, and `_` counts as `-`. Unicode extensions such as `-u-ca-buddhist` are dropped.
 * This needs no definition, so it accepts every valid tag, supported or not.
 *
 * @example
 * canonicalTag('DE_ch'); // 'de-CH'
 * canonicalTag('iw'); // 'he', the current code for Hebrew
 * canonicalTag('not a tag'); // undefined
 */
export function canonicalTag(input: unknown): string | undefined {
  if (typeof input !== 'string') {
    return undefined;
  }
  try {
    return new Intl.Locale(input.trim().replaceAll('_', '-')).baseName;
  } catch {
    // Intl.Locale throws a RangeError for text that isn't a tag.
    return undefined;
  }
}

/** The language subtag of a valid tag. */
export const languageOf = (tag: string): string => new Intl.Locale(tag).language;

/** The region subtag of a valid tag, if it has one. */
export const regionOf = (tag: string): string | undefined => new Intl.Locale(tag).region;

/** Checks if a canonical tag consists of a language only, without script, region or variant. */
export const isLanguageOnly = (tag: string): boolean => !tag.includes('-');
