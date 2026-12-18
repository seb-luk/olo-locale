import { parseAcceptLanguage } from './accept-language.js';
import { canonicalTag, isLanguageOnly, languageOf, regionOf } from './tag.js';
import type { LanguageOf, Locale, LocaleClass, LocaleMap } from './types.js';

/**
 * Checks a definition of locales once, and returns a class whose static methods read, negotiate and pick by it.
 * Throws a `TypeError` if `supported` is empty or has duplicates, if a tag isn't in canonical form,
 * if the default isn't supported, or if a fallback names an unsupported locale or forms a cycle.
 *
 * @example
 * class AppLocale extends defineLocales({
 *   supported: ['en-GB', 'de-DE', 'de-CH'],
 *   default: 'en-GB',
 *   fallbacks: { 'de-CH': 'de-DE' },
 * }) {}
 *
 * AppLocale.request('de-CH,en;q=0.5'); // ['de-CH', 'de-DE', 'en-GB']
 */
export function defineLocales<const T extends string>(definition: {
  readonly supported: readonly T[];
  readonly default: NoInfer<T>;
  readonly fallbacks?: { readonly [K in NoInfer<T>]?: NoInfer<T> };
}): LocaleClass<T> {
  const supported: readonly T[] = Object.freeze([...definition.supported]);
  const supportedSet = new Set<string>(supported);

  if (supported.length === 0) {
    throw new TypeError('A definition needs at least one supported locale.');
  }
  for (const tag of supported) {
    const canonical = canonicalTag(tag);
    if (canonical !== tag) {
      throw new TypeError(
        canonical === undefined
          ? `"${tag}" is not a valid BCP 47 tag.`
          : `Write the locale "${tag}" in canonical form: "${canonical}".`,
      );
    }
  }
  if (supportedSet.size !== supported.length) {
    throw new TypeError('A supported locale is listed twice.');
  }

  const is = (value: unknown): value is T => typeof value === 'string' && supportedSet.has(value);

  if (!is(definition.default)) {
    throw new TypeError(`The default "${definition.default}" is not a supported locale.`);
  }
  const defaultLocale = definition.default;

  const fallbacks = new Map<T, T>();
  for (const [tag, fallback] of Object.entries<T | undefined>(definition.fallbacks ?? {})) {
    if (fallback === undefined) {
      continue;
    }
    if (!is(tag) || !is(fallback)) {
      throw new TypeError(`The fallback "${tag}" → "${fallback}" names a locale that is not supported.`);
    }
    fallbacks.set(tag, fallback);
  }

  // The chain of each supported locale: itself and its fallbacks, in order.
  const chains = new Map<string, readonly T[]>();
  for (const tag of supported) {
    const chain = [tag];
    for (let next = fallbacks.get(tag); next !== undefined; next = fallbacks.get(next)) {
      if (chain.includes(next)) {
        throw new TypeError(`The fallbacks of "${tag}" form a cycle.`);
      }
      chain.push(next);
    }
    chains.set(tag, chain);
  }

  const languageDefaults = new Map<string, T>();
  for (const tag of supported) {
    const language = languageOf(tag);
    if (!languageDefaults.has(language)) {
      languageDefaults.set(language, tag);
    }
  }

  const frozenDefinition = Object.freeze({
    supported,
    default: defaultLocale,
    fallbacks: Object.freeze(Object.fromEntries(fallbacks)) as { readonly [K in T]?: T },
  });

  /** Any input as a canonical tag, supported or not. */
  const readTag = (raw: unknown): string | undefined => {
    if (raw instanceof DefinedLocale) {
      return raw.data;
    }
    return canonicalTag(raw);
  };

  /** The supported locales a canonical tag stands for: its chain, or the chain of its language default. */
  const expand = (tag: string): readonly T[] => {
    const own = chains.get(tag);
    if (own) {
      return own;
    }
    const languageDefault = languageDefaults.get(languageOf(tag));
    return languageDefault === undefined ? [] : (chains.get(languageDefault) ?? []);
  };

  const from = (raw: unknown): T | undefined => {
    const tag = readTag(raw);
    if (tag === undefined) {
      return undefined;
    }
    if (is(tag)) {
      return tag;
    }
    return isLanguageOnly(tag) ? languageDefaults.get(tag) : undefined;
  };

  const request = (input?: string | readonly unknown[]): readonly T[] => {
    const tags = input === undefined ? [] : typeof input === 'string' ? parseAcceptLanguage(input) : input.map(readTag);
    const result = new Set<T>();
    for (const tag of tags) {
      if (tag !== undefined) {
        for (const locale of expand(tag)) {
          result.add(locale);
        }
      }
    }
    result.add(defaultLocale);
    return Object.freeze([...result]);
  };

  const match = (localeRequest: readonly T[], available: Iterable<string>): T | undefined => {
    const availableSet = new Set(available);
    return localeRequest.find((tag) => availableSet.has(tag));
  };

  const pick = <V>(map: LocaleMap<T, V>, localeRequest: T | readonly T[]): V | undefined => {
    const values: Readonly<Record<string, V | undefined>> = map;
    for (const tag of typeof localeRequest === 'string' ? request([localeRequest]) : localeRequest) {
      for (const key of [tag, languageOf(tag)]) {
        const value = Object.hasOwn(values, key) ? values[key] : undefined;
        if (value !== undefined) {
          return value;
        }
      }
    }
    return undefined;
  };

  // TypeScript can't follow the template literal type of a tag that it only knows as a string.
  const language = <U extends T>(tag: U): LanguageOf<U> => languageOf(tag) as LanguageOf<U>;

  const region = (tag: T): string | undefined => regionOf(tag);

  class DefinedLocale implements Locale<T> {
    static readonly definition = frozenDefinition;
    static readonly from = from;
    static readonly is = is;
    static readonly language = language;
    static readonly region = region;
    static readonly request = request;
    static readonly match = match;
    static readonly pick = pick;

    readonly data: T;

    constructor(raw: unknown) {
      const tag = from(raw);
      if (tag === undefined) {
        const input = typeof raw === 'string' ? `"${raw}"` : 'The value';
        throw new TypeError(`${input} is not a supported locale. Supported are ${supported.join(', ')}.`);
      }
      this.data = tag;
    }

    get language(): LanguageOf<T> {
      return language(this.data);
    }

    get region(): string | undefined {
      return region(this.data);
    }

    request(): readonly T[] {
      return request([this.data]);
    }

    toString(): T {
      return this.data;
    }

    toJSON(): T {
      return this.data;
    }
  }

  return DefinedLocale;
}
