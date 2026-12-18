import { canonicalTag } from './tag.js';

/** How many entries of a header are read. The header comes from outside, so its length isn't trusted. */
const MAX_ENTRIES = 32;

/** A quality value as RFC 9110 allows it: 0 to 1, with up to three decimals. */
const QUALITY = /^q=(0(\.\d{0,3})?|1(\.0{0,3})?)$/i;

/**
 * The tags of an `Accept-Language` header, best first, in canonical form and without duplicates.
 * Entries are sorted by their q-value, and entries with the same q-value keep their order.
 * `q=0`, `*` and entries that can't be read are left out. Only the first 32 entries are read.
 * The tags are not checked against a definition.
 *
 * @example
 * parseAcceptLanguage('en;q=0.8, de-CH, de;q=0.9'); // ['de-CH', 'de', 'en']
 */
export function parseAcceptLanguage(header: string): string[] {
  const entries: { tag: string; quality: number }[] = [];

  for (const entry of header.split(',', MAX_ENTRIES)) {
    const [range = '', ...parameters] = entry.split(';').map((part) => part.trim());
    const tag = range === '*' ? undefined : canonicalTag(range);
    const quality = readQuality(parameters);
    if (tag !== undefined && quality !== undefined && quality > 0) {
      entries.push({ tag, quality });
    }
  }

  // Array.prototype.sort is stable, so equal q-values keep the order of the header.
  entries.sort((a, b) => b.quality - a.quality);
  return [...new Set(entries.map(({ tag }) => tag))];
}

/** The q-value of an entry: 1 without one, `undefined` if it can't be read. */
function readQuality(parameters: readonly string[]): number | undefined {
  if (parameters.length === 0) {
    return 1;
  }
  const match = parameters.length === 1 ? QUALITY.exec(parameters[0].replaceAll(' ', '')) : null;
  return match ? Number(match[1]) : undefined;
}
