import { describe, expect, it } from 'vitest';
import { canonicalTag, parseAcceptLanguage } from './index.js';

describe('canonicalTag', () => {
  it.each([
    ['de-CH', 'de-CH'],
    ['DE-ch', 'de-CH'],
    ['de_CH', 'de-CH'],
    [' en ', 'en'],
    ['zh-hant-tw', 'zh-Hant-TW'],
    ['iw', 'he'],
    ['de-CH-u-ca-buddhist', 'de-CH'],
  ])('reads "%s" as "%s"', (input, tag) => {
    expect(canonicalTag(input)).toBe(tag);
  });

  it.each(['', 'not a tag', 'de--CH', '*', '12', 'de-CH;q=1'])('returns undefined for "%s"', (input) => {
    expect(canonicalTag(input)).toBeUndefined();
  });

  it.each([undefined, null, 1, {}, ['de']])('returns undefined for %j', (input) => {
    expect(canonicalTag(input)).toBeUndefined();
  });
});

describe('parseAcceptLanguage', () => {
  it('sorts by q-value and keeps the header order for equal values', () => {
    expect(parseAcceptLanguage('en;q=0.8, de-CH, fr;q=0.8, de;q=0.9')).toEqual(['de-CH', 'de', 'en', 'fr']);
  });

  it('keeps every entry, not only those before the first ";"', () => {
    expect(parseAcceptLanguage('de-CH,de;q=0.9,en;q=0.8')).toEqual(['de-CH', 'de', 'en']);
  });

  it('writes tags in canonical form and removes duplicates', () => {
    expect(parseAcceptLanguage('DE-ch, de_CH;q=0.5, en')).toEqual(['de-CH', 'en']);
  });

  it('leaves out q=0, the wildcard and entries it cannot read', () => {
    expect(parseAcceptLanguage('fr;q=0, *, not a tag, de;q=2, it;q=0.1234, en;level=1, es;q=0.000, nl;Q=0.5')).toEqual([
      'nl',
    ]);
  });

  it('accepts whitespace around entries and parameters', () => {
    expect(parseAcceptLanguage('  de ; q = 0.5 ,en  ')).toEqual(['en', 'de']);
  });

  it('returns an empty list for an empty header', () => {
    expect(parseAcceptLanguage('')).toEqual([]);
    expect(parseAcceptLanguage(' , ,')).toEqual([]);
  });

  it('reads only the first 32 entries', () => {
    const header = [...Array.from({ length: 32 }, () => 'x-invalid-entry'), 'de'].join(',');
    expect(parseAcceptLanguage(header)).toEqual([]);
    expect(parseAcceptLanguage(['de', ...Array.from({ length: 31 }, () => '*')].join(','))).toEqual(['de']);
  });
});
