import type { Casus, Genus } from './categories.js';
import { ruleLanguage } from './inflection.js';
import type { Declination, WordForm } from './types.js';

/** What the rules need to know about a noun. */
export interface Noun {
  /** The nominative singular, such as `'Inhalt'`. */
  readonly text: string;
  /** The grammatical gender. German needs it for the articles and the endings. */
  readonly genus?: Genus;
  /** The nominative plural, for a plural the rules can't build, such as `'Bäume'`. */
  readonly plural?: string;
}

type Cases = { readonly [C in Casus]?: string };

/** The definite articles of German, by gender, and of the plural. */
const GERMAN_ARTICLES: { readonly [G in Genus]?: Cases } & { readonly plural: Cases } = {
  masculinum: { nominativ: 'der', genitiv: 'des', dativ: 'dem', accusativ: 'den' },
  femininum: { nominativ: 'die', genitiv: 'der', dativ: 'der', accusativ: 'die' },
  neutrum: { nominativ: 'das', genitiv: 'des', dativ: 'dem', accusativ: 'das' },
  plural: { nominativ: 'die', genitiv: 'der', dativ: 'den', accusativ: 'die' },
};

const GERMAN_CASES = ['nominativ', 'genitiv', 'dativ', 'accusativ'] as const;

/** The regular German plural: `-(e)n` for feminine nouns, `-e` for others, nothing after `-er`, `-el` and `-en`. */
function germanPlural(text: string, genus: Genus): string {
  if (genus === 'femininum') {
    if (text.endsWith('in')) return `${text}nen`;
    return /(e|el|er)$/.test(text) ? `${text}n` : `${text}en`;
  }
  if (/(er|el|en|chen|lein)$/.test(text)) return text;
  return text.endsWith('e') ? `${text}n` : `${text}e`;
}

function germanDeclination(noun: Noun, genus: Genus): Declination | undefined {
  const singular = GERMAN_ARTICLES[genus];
  if (!singular) return undefined;
  const plural = noun.plural ?? germanPlural(noun.text, genus);
  const male = genus === 'masculinum' || genus === 'neutrum';
  const singularForm: Cases = {
    nominativ: noun.text,
    genitiv: male ? `${noun.text}${/(s|ß|x|z|sch)$/.test(noun.text) ? 'es' : 's'}` : noun.text,
    dativ: noun.text,
    accusativ: noun.text,
  };
  const pluralForm: Cases = {
    nominativ: plural,
    genitiv: plural,
    dativ: /[ns]$/.test(plural) ? plural : `${plural}n`,
    accusativ: plural,
  };
  const cell = (article: string | undefined, text: string | undefined): WordForm =>
    article === undefined ? [text ?? noun.text] : [article, text ?? noun.text];

  return Object.fromEntries(
    GERMAN_CASES.map((casus) => [
      casus,
      {
        singular: { [genus]: cell(singular[casus], singularForm[casus]) },
        plural: { [genus]: cell(GERMAN_ARTICLES.plural[casus], pluralForm[casus]) },
      },
    ]),
  ) as Declination;
}

/** The regular English plural: `-es` after a sibilant, `-ies` for a consonant and `-y`, `-s` otherwise. */
function englishPlural(text: string): string {
  if (/(s|x|z|ch|sh)$/.test(text)) return `${text}es`;
  if (/[^aeiou]y$/.test(text)) return `${text.slice(0, -1)}ies`;
  return `${text}s`;
}

function englishDeclination(noun: Noun): Declination {
  // English nouns have no case endings. The possessive is written in the sentence.
  const cell = {
    singular: { neutrum: ['the', noun.text] },
    plural: { neutrum: ['the', noun.plural ?? englishPlural(noun.text)] },
  } as const;
  return { nominativ: cell, genitiv: cell, accusativ: cell };
}

/**
 * The declination of a noun by the rules of its language, with the definite article as its determiner, or
 * `undefined` if the language has no rules or the rules need a genus that isn't given. Rules exist for German, which
 * needs the genus, and English. Irregular plurals have to be given as `plural`. The rules don't know weak nouns, such as
 * "den Menschen", or umlauts in the plural.
 *
 * @example
 * nounDeclination('de', { text: 'Inhalt', genus: 'masculinum' })?.genitiv; // { singular: { masculinum: ['des', 'Inhalts'] }, plural: … }
 * nounDeclination('en', { text: 'request' })?.nominativ?.plural; // { neutrum: ['the', 'requests'] }
 */
export function nounDeclination(language: string, noun: Noun): Declination | undefined {
  switch (ruleLanguage(language)) {
    case 'de':
      return noun.genus === undefined ? undefined : germanDeclination(noun, noun.genus);
    case 'en':
      return englishDeclination(noun);
    default:
      return undefined;
  }
}
