import type { Aspect, Casus, Genus, Modus, Nonfinity, Numerus, Person, Tempus, Voice } from './categories.js';

/** One value of each inflection category. */
export interface Inflection {
  readonly casus: Casus;
  readonly numerus: Numerus;
  readonly genus: Genus;
  readonly voice: Voice;
  readonly modus: Modus;
  readonly tempus: Tempus;
  readonly aspect: Aspect;
  readonly person: Person;
}

/** The inflection that is wanted. A `count` chooses the numerus, unless `numerus` is given. */
export interface InflectionRequest extends Partial<Inflection> {
  /** The number of things, such as 3 in "3 teachers". */
  readonly count?: number;
}

/** A word, or a compound word in parts that are joined without a space. */
export type WordPart = string | readonly string[];

/**
 * A word or noun phrase, optionally with a determiner first.
 *
 * @example
 * ['Lehrerin']
 * ['die', 'Lehrerin']
 * ['die', ['Künstlerinnen', 'kollektiv']]
 */
export type WordForm = readonly [noun: WordPart] | readonly [determiner: string, noun: WordPart];

/** All forms of a noun, by case, number and gender. */
export type Declination = {
  readonly [C in Casus]?: { readonly [N in Numerus]?: { readonly [G in Genus]?: WordForm } };
};

/** All forms of a verb: the forms without person and number, and the finite forms by voice down to gender. */
export interface Conjugation {
  readonly infinite?: { readonly [N in Nonfinity]?: readonly string[] };
  readonly finite?: {
    readonly [V in Voice]?: {
      readonly [M in Modus]?: {
        readonly [T in Tempus]?: {
          readonly [A in Aspect]?: {
            readonly [P in Person]?: {
              readonly [N in Numerus]?: { readonly [G in Genus]?: readonly string[] };
            };
          };
        };
      };
    };
  };
}
