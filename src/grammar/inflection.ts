import type { Numerus } from './categories.js';
import type { Inflection } from './types.js';

/** For each category, the values a language doesn't have, and the value it uses instead. */
type Reductions = { readonly [K in keyof Inflection]?: { readonly [V in Inflection[K]]?: Inflection[K] } };

const SINGULAR_AND_PLURAL: { readonly [V in Numerus]?: Numerus } = {
  singulative: 'plural',
  dual: 'plural',
  trial: 'plural',
  distributivePlural: 'plural',
  paucal: 'plural',
  superplural: 'plural',
};

const SUBJUNCTIVE_MOODS = {
  hypothetical: 'coniunctivus',
  potentialis: 'coniunctivus',
  presumptiv: 'coniunctivus',
  dubitativ: 'coniunctivus',
  relativus: 'coniunctivus',
  interrogativ: 'coniunctivus',
} as const;

const english: Reductions = {
  genus: {
    communis: 'neutrum',
    femininum: 'neutrum',
    masculinum: 'neutrum',
    animatus: 'neutrum',
    inanimatus: 'neutrum',
  },
  numerus: SINGULAR_AND_PLURAL,
  casus: {
    dativ: 'accusativ',
    vocativ: 'accusativ',
    ablativ: 'accusativ',
    locativ: 'accusativ',
    instrumental: 'accusativ',
  },
  voice: { antipassive: 'active', middle: 'active' },
  modus: {
    energikus: 'indicativ',
    admirativ: 'indicativ',
    optativ: 'imperative',
    desiderativ: 'imperative',
    hortativ: 'imperative',
    jussiv: 'imperative',
    nezessitativ: 'imperative',
    ...SUBJUNCTIVE_MOODS,
  },
  tempus: { plusquamperfect: 'past' },
};

const german: Reductions = {
  genus: { communis: 'neutrum', animatus: 'neutrum', inanimatus: 'neutrum' },
  numerus: SINGULAR_AND_PLURAL,
  casus: { vocativ: 'accusativ', ablativ: 'accusativ', locativ: 'accusativ', instrumental: 'accusativ' },
  voice: { antipassive: 'active', middle: 'active' },
  modus: {
    energikus: 'indicativ',
    admirativ: 'indicativ',
    optativ: 'indicativ',
    desiderativ: 'indicativ',
    hortativ: 'indicativ',
    imperative: 'indicativ',
    jussiv: 'indicativ',
    nezessitativ: 'indicativ',
    ...SUBJUNCTIVE_MOODS,
  },
  aspect: { imperfect: 'perfect', stative: 'perfect', progressive: 'perfect' },
};

const reductions: Readonly<Record<string, Reductions>> = { de: german, en: english };

/** The language subtag of a language or a tag, in lowercase. Grammar rules only depend on it. */
export const ruleLanguage = (language: string): string => language.toLowerCase().split(/[-_]/)[0];

/** The values of an inflection request, after `reduceInflection`. */
export type Reduced<I> = { [K in keyof I]: K extends keyof Inflection ? Inflection[K] : I[K] };

/**
 * Maps each category of an inflection to the value the language has, such as the vocative to the accusative in German.
 * Other fields are kept. A language without rules gets the inflection unchanged.
 * `language` may be a language or a tag. Rules exist for German and English.
 *
 * @example
 * reduceInflection('de', { casus: 'vocativ', numerus: 'dual' }); // { casus: 'accusativ', numerus: 'plural' }
 */
export function reduceInflection<I extends Partial<Inflection>>(language: string, inflection: I): Reduced<I> {
  const rules: Readonly<Record<string, Readonly<Record<string, string>> | undefined>> =
    reductions[ruleLanguage(language)] ?? {};
  const result: Record<string, unknown> = { ...inflection };
  for (const [category, value] of Object.entries(inflection)) {
    const replacement =
      typeof value === 'string' && Object.hasOwn(rules, category) ? rules[category]?.[value] : undefined;
    if (replacement !== undefined) {
      result[category] = replacement;
    }
  }
  // The result has the keys of the input, and only replaces a category value with another one of the same category.
  return result as Reduced<I>;
}
