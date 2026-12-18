import { Genus } from './categories.js';
import { type GenderOptions, genderInclusive } from './gender.js';
import { reduceInflection } from './inflection.js';
import { numerusFor } from './numerus.js';
import type { Conjugation, Declination, Inflection, InflectionRequest, WordForm } from './types.js';

/** The form of a noun that is wanted, and how to build a gender-inclusive one. */
export interface DeclineRequest extends InflectionRequest, GenderOptions {
  /**
   * If not `false`, a gender-inclusive form is built when the genus is missing, male or female,
   * and the declination has a male and a female form. The default is `true`.
   */
  readonly inclusive?: boolean;
}

type Cell = { readonly [G in Genus]?: WordForm };

const numerusOf = (language: string, request: InflectionRequest) =>
  request.numerus ?? (request.count === undefined ? 'singular' : numerusFor(language, request.count));

/**
 * The form of a noun for a count or numerus, a case and a genus, or `undefined` if the declination has none.
 * The inflection is reduced to the forms the language has first. Then it tries, in this order,
 * the case and numerus that were asked for, and the nominative singular. In each, it takes the gender-inclusive form,
 * the form of the requested genus, or the form of the first genus in the order of `Genus` that it has.
 * Without a count or numerus, it takes the singular. Without a case, the nominative.
 *
 * @example
 * decline(teacher, 'de', { count: 3, casus: 'dativ' }); // ['den', 'Lehrern/Lehrerinnen']
 * decline(teacher, 'de', { count: 1, genus: 'femininum', inclusive: false }); // ['die', 'Lehrerin']
 */
export function decline(
  declination: Declination,
  language: string,
  request: DeclineRequest = {},
): WordForm | undefined {
  const { casus, numerus } = reduceInflection(language, {
    casus: request.casus ?? 'nominativ',
    numerus: numerusOf(language, request),
  });
  const genus = request.genus === undefined ? undefined : reduceInflection(language, { genus: request.genus }).genus;
  const inclusive =
    request.inclusive !== false &&
    (request.genus === undefined || request.genus === 'masculinum' || request.genus === 'femininum');

  const formIn = (cell: Cell | undefined): WordForm | undefined => {
    if (cell === undefined) {
      return undefined;
    }
    if (inclusive && cell.femininum && cell.masculinum) {
      const form = genderInclusive(language, cell.femininum, cell.masculinum, request);
      if (form) {
        return form;
      }
    }
    const available =
      genus !== undefined && cell[genus] ? genus : Object.values(Genus).find((candidate) => cell[candidate]);
    return available === undefined ? undefined : cell[available];
  };

  return formIn(declination[casus]?.[numerus]) ?? formIn(declination.nominativ?.singular);
}

/** The levels of `Conjugation.finite`, from the outside in. The last ones are given up first. */
const LEVELS = ['voice', 'modus', 'tempus', 'aspect', 'person', 'numerus', 'genus'] as const;

/**
 * The form of a verb for a count or numerus, a person, a tense and so on, or `undefined` if the conjugation has none.
 * The inflection is reduced to the forms the language has first. Missing values are the active indicative present,
 * stative aspect, first person singular and neuter. If there is no form, it replaces the genus, numerus, person,
 * aspect, tense, mood and voice with these values, one after the other, until it finds one.
 *
 * @example
 * conjugate(go, 'en', { person: 'third', count: 1 }); // ['goes']
 */
export function conjugate(
  conjugation: Conjugation,
  language: string,
  request: InflectionRequest = {},
): readonly string[] | undefined {
  const defaults: Inflection = reduceInflection(language, {
    casus: 'nominativ',
    numerus: 'singular',
    genus: 'neutrum',
    voice: 'active',
    modus: 'indicativ',
    tempus: 'present',
    aspect: 'stative',
    person: 'first',
  });
  const wanted: Inflection = {
    ...defaults,
    ...reduceInflection(language, {
      ...(request.voice && { voice: request.voice }),
      ...(request.modus && { modus: request.modus }),
      ...(request.tempus && { tempus: request.tempus }),
      ...(request.aspect && { aspect: request.aspect }),
      ...(request.person && { person: request.person }),
      ...(request.genus && { genus: request.genus }),
      numerus: numerusOf(language, request),
    }),
  };

  for (let relaxed = 0; relaxed <= LEVELS.length; relaxed++) {
    let node: unknown = conjugation.finite;
    LEVELS.forEach((level, index) => {
      const key = index < LEVELS.length - relaxed ? wanted[level] : defaults[level];
      node = typeof node === 'object' && node !== null ? (node as Record<string, unknown>)[key] : undefined;
    });
    if (Array.isArray(node)) {
      return node as readonly string[];
    }
  }
  return undefined;
}
