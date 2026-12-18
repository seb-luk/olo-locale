/**
 * The language subtag of a tag type.
 *
 * @example
 * type German = LanguageOf<'de-CH'>; // 'de'
 */
export type LanguageOf<T extends string> = T extends `${infer Language}-${string}` ? Language : T;

/** The locales an app supports, its default and its fallbacks. All tags are written in canonical form. */
export interface LocaleDefinition<T extends string = string> {
  /** The supported locales. The first one of a language is its language default. */
  readonly supported: readonly T[];
  /** The locale that ends every request. */
  readonly default: T;
  /** The supported locale to try next if a locale isn't available, such as `'de-CH'` → `'de-DE'`. */
  readonly fallbacks?: { readonly [K in T]?: T };
}

/** Values by locale or by language, such as `{ de: 'Begriff', 'de-CH': 'Begriff', en: 'term' }`. */
export type LocaleMap<T extends string, V> = { readonly [K in T | LanguageOf<T>]?: V };

/** An instance of a class that `defineLocales` creates. */
export interface Locale<T extends string> {
  /** The tag. */
  readonly data: T;

  /** The language subtag. */
  readonly language: LanguageOf<T>;

  /** The region subtag, if the tag has one. */
  readonly region: string | undefined;

  /** The request for this locale: the locale, its fallbacks and the default. */
  request(): readonly T[];

  /** The tag. */
  toString(): T;

  /** The tag. */
  toJSON(): T;
}

/** A class that `defineLocales` creates. */
export interface LocaleClass<T extends string> {
  /** Reads a supported locale like `from`. Throws a `TypeError` if it isn't one. */
  new (raw: unknown): Locale<T>;

  /** The definition, frozen. */
  readonly definition: Required<LocaleDefinition<T>>;

  /**
   * The supported locale that the input means, or `undefined`. Never the default.
   * Reads tags in any case and with `_`, a language alone as its language default, and instances.
   */
  from(raw: unknown): T | undefined;

  /** Checks if a value is a supported tag in canonical form. */
  is(value: unknown): value is T;

  /** The language subtag of a tag. */
  language<U extends T>(tag: U): LanguageOf<U>;

  /** The region subtag of a tag, if it has one. */
  region(tag: T): string | undefined;

  /**
   * The supported locales someone accepts, best first, ending with the default.
   * Takes an `Accept-Language` header, or a list of tags in order of preference. Unreadable entries are left out.
   * A supported tag adds itself and its fallbacks. A language alone, or a tag that isn't supported,
   * adds the language default of its language and that locale's fallbacks.
   */
  request(input?: string | readonly unknown[]): readonly T[];

  /** The first locale of the request that is available, or `undefined`. */
  match(request: readonly T[], available: Iterable<string>): T | undefined;

  /**
   * The value for the first locale of the request that the map has, or `undefined`.
   * For each locale, a value for the tag comes before a value for its language.
   * A single tag is turned into its request first.
   */
  pick<V>(map: LocaleMap<T, V>, request: T | readonly T[]): V | undefined;
}

/**
 * The supported tags of a class that `defineLocales` creates.
 *
 * @example
 * type AppTag = LocaleOf<typeof AppLocale>; // 'en-GB' | 'de-DE' | …
 */
export type LocaleOf<C> = C extends LocaleClass<infer T> ? T : never;
