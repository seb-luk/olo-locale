import { describe, expect, expectTypeOf, it } from 'vitest';
import { defineLocales, type LanguageOf, type LocaleOf, oloteoLocales } from './index.js';

class AppLocale extends defineLocales(oloteoLocales) {}
type AppTag = LocaleOf<typeof AppLocale>;

describe('defineLocales', () => {
  it('rejects an empty list of supported locales', () => {
    expect(() => defineLocales({ supported: [], default: 'en' as never })).toThrow(TypeError);
  });

  it.each([['de-ch'], ['de_CH'], ['not a tag'], ['iw']])('rejects the tag "%s", which is not canonical', (tag) => {
    expect(() => defineLocales({ supported: [tag], default: tag })).toThrow(TypeError);
  });

  it('rejects duplicates', () => {
    expect(() => defineLocales({ supported: ['de', 'de'], default: 'de' })).toThrow(TypeError);
  });

  it('rejects a default that is not supported', () => {
    // @ts-expect-error The default has to be supported.
    expect(() => defineLocales({ supported: ['de'], default: 'en' })).toThrow(TypeError);
  });

  it('rejects fallbacks to or from unsupported locales', () => {
    // @ts-expect-error The fallback has to be supported.
    expect(() => defineLocales({ supported: ['de-CH'], default: 'de-CH', fallbacks: { 'de-CH': 'de-DE' } })).toThrow(
      TypeError,
    );
    // @ts-expect-error The locale has to be supported.
    expect(() => defineLocales({ supported: ['de-DE'], default: 'de-DE', fallbacks: { 'de-CH': 'de-DE' } })).toThrow(
      TypeError,
    );
  });

  it('rejects fallbacks that form a cycle', () => {
    const supported = ['a', 'b', 'c'] as const;
    expect(() => defineLocales({ supported, default: 'a', fallbacks: { a: 'b', b: 'c', c: 'a' } })).toThrow(TypeError);
    expect(() => defineLocales({ supported, default: 'a', fallbacks: { a: 'a' } })).toThrow(TypeError);
  });

  it('keeps definitions apart', () => {
    class German extends defineLocales({ supported: ['de-CH', 'de-DE'], default: 'de-CH' }) {}

    expect(German.from('de')).toBe('de-CH');
    expect(AppLocale.from('de')).toBe('de-DE');
    expect(German.request()).toEqual(['de-CH']);
  });

  it('freezes its definition and does not share the arrays it was given', () => {
    const supported = ['de-DE', 'en-GB'];
    class Copy extends defineLocales({ supported, default: 'en-GB' }) {}
    supported.push('fr-FR');

    expect(Copy.definition.supported).toEqual(['de-DE', 'en-GB']);
    expect(Object.isFrozen(Copy.definition)).toBe(true);
    expect(Object.isFrozen(Copy.definition.supported)).toBe(true);
    expect(Copy.definition.fallbacks).toEqual({});
  });

  it('infers the supported tags as literal types', () => {
    expectTypeOf<AppTag>().toEqualTypeOf<'en-GB' | 'en-US' | 'de-DE' | 'de-AT' | 'de-CH'>();
    expectTypeOf<LanguageOf<AppTag>>().toEqualTypeOf<'en' | 'de'>();
    expectTypeOf(AppLocale.from).returns.toEqualTypeOf<AppTag | undefined>();
  });
});

describe('from', () => {
  it.each([
    ['de-CH', 'de-CH'],
    ['DE_ch', 'de-CH'],
    ['en-us', 'en-US'],
    ['de', 'de-DE'],
    ['EN', 'en-GB'],
    ['DE', 'de-DE'],
  ])('reads "%s" as "%s"', (input, tag) => {
    expect(AppLocale.from(input)).toBe(tag);
  });

  it.each(['fr', 'fr-FR', 'xx-YY', 'de-LI', 'CH', 'GB', 'AT', 'de-Latn', '', 'not a tag'])(
    'returns undefined for "%s", never the default',
    (input) => {
      expect(AppLocale.from(input)).toBeUndefined();
    },
  );

  it.each([undefined, null, 1, true, ['de-CH']])('returns undefined for %j', (input) => {
    expect(AppLocale.from(input)).toBeUndefined();
  });

  it('does not read objects, such as the one the old package stored', () => {
    expect(AppLocale.from({ locale: 'de-CH', language: 'de', region: 'CH' })).toBeUndefined();
    expect(AppLocale.from({ language: 'de' })).toBeUndefined();
  });

  it('reads instances', () => {
    expect(AppLocale.from(new AppLocale('de-at'))).toBe('de-AT');
  });

  it('works without its class', () => {
    expect(['de_ch', 'fr', 'en'].map(AppLocale.from)).toEqual(['de-CH', undefined, 'en-GB']);
  });
});

describe('is', () => {
  it('accepts only supported tags in canonical form', () => {
    expect(AppLocale.is('de-CH')).toBe(true);
    expect(AppLocale.is('de-ch')).toBe(false);
    expect(AppLocale.is('de')).toBe(false);
    expect(AppLocale.is('fr-FR')).toBe(false);
    expect(AppLocale.is(new AppLocale('de-CH'))).toBe(false);
    expect(AppLocale.is(undefined)).toBe(false);
  });
});

describe('language and region', () => {
  it('reads the subtags', () => {
    expect(AppLocale.language('de-CH')).toBe('de');
    expect(AppLocale.region('de-CH')).toBe('CH');
    expectTypeOf(AppLocale.language('de-CH')).toEqualTypeOf<'de'>();
  });

  it('handles scripts and tags without a region', () => {
    class Chinese extends defineLocales({ supported: ['zh-Hant-TW', 'zh'], default: 'zh' }) {}

    expect(Chinese.language('zh-Hant-TW')).toBe('zh');
    expect(Chinese.region('zh-Hant-TW')).toBe('TW');
    expect(Chinese.region('zh')).toBeUndefined();
  });
});

describe('request', () => {
  it.each([
    ['en-GB', ['en-GB']],
    ['en-US', ['en-US', 'en-GB']],
    ['de-DE', ['de-DE', 'en-GB']],
    ['de-AT', ['de-AT', 'de-DE', 'en-GB']],
    ['de-CH', ['de-CH', 'de-DE', 'en-GB']],
  ])('gives the old fallback list of the preset for %s', (tag, expected) => {
    expect(AppLocale.request([tag])).toEqual(expected);
  });

  it('reads an Accept-Language header', () => {
    expect(AppLocale.request('de-CH,de;q=0.9,en;q=0.8')).toEqual(['de-CH', 'de-DE', 'en-GB']);
    expect(AppLocale.request('en-US, de;q=0.5')).toEqual(['en-US', 'en-GB', 'de-DE']);
  });

  it('reads a list of tags and instances, and leaves out what it cannot read', () => {
    expect(AppLocale.request(['de-AT', 'en'])).toEqual(['de-AT', 'de-DE', 'en-GB']);
    expect(AppLocale.request([new AppLocale('en-US'), { language: 'fr' }, 'nonsense', 3, 'de'])).toEqual([
      'en-US',
      'en-GB',
      'de-DE',
    ]);
  });

  it('gives the language default for a language alone or an unsupported region', () => {
    expect(AppLocale.request(['de'])).toEqual(['de-DE', 'en-GB']);
    expect(AppLocale.request(['de-LI'])).toEqual(['de-DE', 'en-GB']);
    expect(AppLocale.request(['fr-FR'])).toEqual(['en-GB']);
  });

  it('never adds the language default to a supported tag', () => {
    class Swiss extends defineLocales({ supported: ['de-CH', 'de-DE', 'en-GB'], default: 'en-GB' }) {}

    expect(Swiss.request(['de-DE'])).toEqual(['de-DE', 'en-GB']);
    expect(Swiss.request(['de'])).toEqual(['de-CH', 'en-GB']);
  });

  it('follows fallbacks over several steps', () => {
    class Chain extends defineLocales({
      supported: ['de-CH', 'de-AT', 'de-DE', 'en'],
      default: 'en',
      fallbacks: { 'de-CH': 'de-AT', 'de-AT': 'de-DE' },
    }) {}

    expect(Chain.request(['de-CH'])).toEqual(['de-CH', 'de-AT', 'de-DE', 'en']);
  });

  it('gives only the default without input', () => {
    expect(AppLocale.request()).toEqual(['en-GB']);
    expect(AppLocale.request('')).toEqual(['en-GB']);
    expect(AppLocale.request([])).toEqual(['en-GB']);
  });

  it('accepts a request again and gives the same request', () => {
    const request = AppLocale.request('de-CH, en-US');
    expect(AppLocale.request(request)).toEqual(request);
  });

  it('returns a plain, frozen array', () => {
    const request = AppLocale.request(['en-GB']);
    expect(Object.getPrototypeOf(request)).toBe(Array.prototype);
    expect(Object.isFrozen(request)).toBe(true);
    expect(request.map((tag) => `${tag}!`)).toEqual(['en-GB!']);
  });
});

describe('match', () => {
  it('follows the order of the request, not of the available locales', () => {
    expect(AppLocale.match(['de-DE', 'en-GB'], ['en-GB', 'de-DE'])).toBe('de-DE');
  });

  it('never takes a locale that is not in the request', () => {
    const request = AppLocale.request(['de-DE']);
    expect(AppLocale.match(request, ['de-CH', 'en-GB'])).toBe('en-GB');
    expect(AppLocale.match(request, ['de-CH'])).toBeUndefined();
  });

  it('accepts any iterable of available locales', () => {
    expect(AppLocale.match(['de-CH', 'de-DE'], new Set(['de-DE']))).toBe('de-DE');
    expect(AppLocale.match(['de-CH'], [])).toBeUndefined();
  });
});

describe('pick', () => {
  const terms = { de: 'Begriff', en: 'term', 'de-CH': 'Begriff (CH)' };

  it('takes the first locale of the request that the map has, by tag before language', () => {
    expect(AppLocale.pick(terms, AppLocale.request(['de-CH']))).toBe('Begriff (CH)');
    expect(AppLocale.pick(terms, AppLocale.request(['de-AT']))).toBe('Begriff');
    expect(AppLocale.pick(terms, AppLocale.request(['fr']))).toBe('term');
  });

  it('turns a single tag into its request', () => {
    expect(AppLocale.pick(terms, 'en-US')).toBe('term');
    expect(AppLocale.pick({ en: 'term' }, 'de-AT')).toBe('term');
  });

  it('skips undefined values and inherited keys, and keeps falsy ones', () => {
    expect(AppLocale.pick({ de: undefined, en: 'term' }, 'de-DE')).toBe('term');
    expect(AppLocale.pick({ de: 0, en: 1 }, 'de-DE')).toBe(0);
    expect(AppLocale.pick(Object.create({ en: 'inherited' }), 'en-GB')).toBeUndefined();
  });

  it('returns undefined if nothing fits', () => {
    expect(AppLocale.pick({ 'de-CH': 'x' }, 'de-DE')).toBeUndefined();
  });
});

describe('instances', () => {
  it('reads a supported locale and throws a TypeError for anything else', () => {
    expect(new AppLocale('de_ch').data).toBe('de-CH');
    expect(() => new AppLocale('fr')).toThrow(TypeError);
    expect(() => new AppLocale(undefined)).toThrow(TypeError);
  });

  it('offers the parts and the request of its tag', () => {
    const locale = new AppLocale('de-CH');
    expect(locale.language).toBe('de');
    expect(locale.region).toBe('CH');
    expect(locale.request()).toEqual(['de-CH', 'de-DE', 'en-GB']);
  });

  it('is plain data in JSON and text', () => {
    const locale = new AppLocale('de-AT');
    expect(JSON.stringify({ locale })).toBe('{"locale":"de-AT"}');
    expect(`${locale}`).toBe('de-AT');
    expect(new AppLocale(locale.toJSON()).data).toBe(locale.data);
  });
});
