import { Aspect, Modus, Nonfinity, Person, Tempus, Voice } from './inflection-verb.constants.ts';
import { Casus, Genus, Numerus } from './inflection-noun.constants.ts';

export type DeclinationItem = [string | string[]] | [string, string | string[]];

/**
 * A declination is a map of all inflection of nouns and noun modifiers (determiners, adjectives, participles, and numerals).
 * The map levels are case (e.g. `Baum` & `Baumes`), number (e.g. `Baum` & `Bäume`) and gender (e.g. `der` & `die`).
 */
export type Declination = {
  [casus in Casus]?: {
    [numerus in Numerus]?: {
      [genus in Genus]?: DeclinationItem;
    };
  };
};

/**
 * In linguistics, conjugation is the creation of derived forms of a verb from its principal parts by inflection.
 * @example english present simple would be mapped to `ACTIVE` > `INDICATIV` > `PRESENT` > `STATIVE` > …
 * @example english present progressive would be mapped to `ACTIVE` > `INDICATIV` > `PRESENT` > `PROGRESSIVE` > …
 * @example english past perfect would be mapped to `ACTIVE` > `INDICATIV` > `PAST` > `PERFECT` > …
 * @example english past perfect progressive would be mapped to `ACTIVE` > `INDICATIV` > `PAST` > `IMPERFECT` > …
 */
export type Conjugation = {
  infinite: {
    [infinite in Nonfinity]?: string[];
  };
  finite: {
    [voice in Voice]?: {
      [modus in Modus]?: {
        [tempus in Tempus]?: {
          [aspect in Aspect]?: {
            [person in Person]?: {
              [numerus in Numerus]?: {
                [genus in Genus]?: string[];
              };
            };
          };
        };
      };
    };
  };
};
