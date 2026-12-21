import { canonicalTag } from 'olo-locale';
import {
  Aspect,
  Casus,
  type Conjugation,
  conjugate,
  type Declination,
  type DeclineRequest,
  decline,
  Genus,
  Modus,
  Nonfinity,
  Numerus,
  nounDeclination,
  Person,
  Tempus,
  Voice,
  WordClass,
  type WordForm,
  type WordPart,
} from 'olo-locale/grammar';
import { z } from 'zod';

/** A schema for the values of a category, such as `Casus`. */
const valuesOf = <T extends string>(category: Readonly<Record<string, T>>) =>
  z.enum(Object.values(category) as [T, ...T[]]);

/** A schema for an object whose keys are values of a category, each optional. */
const byCategory = <T extends string, S extends z.ZodType>(category: Readonly<Record<string, T>>, value: S) =>
  z.partialRecord(valuesOf(category), value);

const text = z.string().min(1);
const wordPart = z.union([text, z.array(text).min(1)]);
const wordForm = z.union([z.tuple([wordPart]), z.tuple([text, wordPart])]);
const texts = z.array(text).min(1);

/** The schema of a `Declination`. */
export const DeclinationSchema: z.ZodType<Declination> = byCategory(
  Casus,
  byCategory(Numerus, byCategory(Genus, wordForm)),
);

/** The schema of a `Conjugation`. */
export const ConjugationSchema: z.ZodType<Conjugation> = z.strictObject({
  infinite: byCategory(Nonfinity, texts).optional(),
  finite: byCategory(
    Voice,
    byCategory(
      Modus,
      byCategory(Tempus, byCategory(Aspect, byCategory(Person, byCategory(Numerus, byCategory(Genus, texts))))),
    ),
  ).optional(),
});

/** The word classes that are declined. */
export const declinedClasses = [
  WordClass.substantivum,
  WordClass.adiectivum,
  WordClass.participium,
  WordClass.numerale,
  WordClass.determinativum,
  WordClass.pronomen,
] as const;

/** The word classes that are conjugated. */
export const conjugatedClasses = [WordClass.verbum] as const;

/** The word classes that aren't inflected. */
export const uninflectedClasses = [WordClass.adverbium, WordClass.adpositio, WordClass.coniunctio] as const;

/** Whether a word class is declined. */
const isDeclinedClass = (wordClass: WordClass): boolean => (declinedClasses as readonly string[]).includes(wordClass);

/** Whether a word class is conjugated. */
const isConjugatedClass = (wordClass: WordClass): boolean =>
  (conjugatedClasses as readonly string[]).includes(wordClass);

/** A language tag, read with `canonicalTag`: `'de_ch'` becomes `'de-CH'`. */
const tag = text.transform((value, ctx) => {
  const canonical = canonicalTag(value);
  if (canonical === undefined) {
    ctx.addIssue({ code: 'custom', message: `"${value}" isn't a language tag.`, input: value });
    return z.NEVER;
  }
  return canonical;
});

/**
 * The schema of a word, with the fields of the old `Word` of the Oloteo libraries: its `unmarked` form in parts, its
 * word class in `class`, its `locale`, its genders in `genus`, and its `declination` or `conjugation`. The word class
 * decides which of the two it may have: a declined class a `declination`, a conjugated class a `conjugation`, and an
 * uninflected class neither. The old `language` is the `locale`, a BCP 47 tag.
 */
export const WordSchema = z
  .strictObject({
    unmarked: z.array(text).min(1).readonly(),
    class: valuesOf(WordClass),
    locale: tag.optional(),
    genus: z.array(valuesOf(Genus)).min(1).readonly().optional(),
    declination: DeclinationSchema.optional(),
    conjugation: ConjugationSchema.optional(),
  })
  .superRefine((word, ctx) => {
    if (word.declination && !isDeclinedClass(word.class)) {
      ctx.addIssue({ code: 'custom', path: ['declination'], message: `A ${word.class} isn't declined.` });
    }
    if (word.conjugation && !isConjugatedClass(word.class)) {
      ctx.addIssue({ code: 'custom', path: ['conjugation'], message: `A ${word.class} isn't conjugated.` });
    }
  });

/** A validated word. */
export type WordData = Readonly<z.infer<typeof WordSchema>>;

/** The form of a word that is wanted. */
export interface WordRequest extends DeclineRequest {
  /**
   * The locale the form is wanted in, a language tag. A word with a locale of its own takes it from the word, and the
   * one asked for has to have the same language. A word without one needs it here.
   */
  readonly locale?: string;
  /** A nonfinite form of a verb, such as `particip`. It replaces the finite inflection. */
  readonly nonfinity?: Nonfinity;
  /** Whether a noun keeps its determiner. The default is `false`. */
  readonly determiner?: boolean;
}

/** The text of a word part: a compound is joined without a space. */
const partText = (part: WordPart): string => (typeof part === 'string' ? part : part.join(''));

/** The text of a word form, with or without its determiner. */
const formText = (form: WordForm, determiner: boolean): string =>
  form.length === 1 ? partText(form[0]) : determiner ? `${form[0]} ${partText(form[1])}` : partText(form[1]);

/** The language subtag of a canonical tag. */
const languageOf = (tag: string): string => new Intl.Locale(tag).language;

/**
 * The locale to inflect a word in: its own, or the one asked for if it has none. Throws a `TypeError` if there is
 * neither, if the one asked for isn't a tag, or if it has another language than the word.
 */
function localeOf(word: WordData, requested: string | undefined): string {
  const asked = requested === undefined ? undefined : canonicalTag(requested);
  if (requested !== undefined && asked === undefined) {
    throw new TypeError(`"${requested}" isn't a language tag.`);
  }
  if (word.locale === undefined) {
    if (asked === undefined) {
      throw new TypeError(`The word "${Word.text(word)}" has no locale, and none was asked for.`);
    }
    return asked;
  }
  if (asked !== undefined && languageOf(asked) !== languageOf(word.locale)) {
    throw new TypeError(
      `The word "${Word.text(word)}" is in "${word.locale}", which doesn't fit the locale "${asked}".`,
    );
  }
  return word.locale;
}

/** The cells of `override` in place of those of `base`, by case, number and gender. */
function mergeDeclinations(base: Declination, override: Declination): Declination {
  const merged: Record<string, Record<string, Record<string, WordForm>>> = {};
  for (const declination of [base, override]) {
    for (const [casus, byNumerus] of Object.entries(declination)) {
      for (const [numerus, byGenus] of Object.entries(byNumerus ?? {})) {
        merged[casus] ??= {};
        merged[casus][numerus] = { ...merged[casus][numerus], ...byGenus };
      }
    }
  }
  return merged;
}

/**
 * A word with its word class and its grammatical forms. The word class decides how it is inflected: with `decline`,
 * with `conjugate`, or not at all. A noun with a `genus` gets its forms from the rules of its language, and its
 * `declination` only adds or replaces the cells that the rules get wrong.
 *
 * @example
 * const content = new Word({ unmarked: ['Inhalt'], class: 'substantivum', locale: 'de-DE', genus: ['masculinum'] });
 * content.inflect({ casus: 'genitiv', determiner: true }); // 'des Inhalts'
 * content.inflect({ locale: 'de-CH', count: 3 }); // 'Inhalte'
 * content.inflect({ locale: 'en-GB' }); // throws a TypeError: the word is German
 * Word.inflect({ unmarked: ['Inhalt'], class: 'substantivum', genus: ['masculinum'] }, { locale: 'de', count: 3 }); // 'Inhalte'
 */
export class Word {
  /** Whether the word is of a class that is declined. */
  static isDeclined(word: WordData): boolean {
    return isDeclinedClass(word.class);
  }

  /** Whether the word is of a class that is conjugated. */
  static isConjugated(word: WordData): boolean {
    return isConjugatedClass(word.class);
  }

  /** The unmarked text of the word: its parts, joined without a space. */
  static text(word: WordData): string {
    return word.unmarked.join('');
  }

  /**
   * The declination of a word in its locale, or in `locale` if it has none, or `undefined` if it has no declination.
   * A noun with a `genus` gets the forms that the rules of the language build for its first genus, with the cells of
   * its `declination` in their place. The nominative plural of that genus in its `declination` gives the rules an
   * irregular plural, such as "Bäume". Other words have their `declination` as it is. Throws a `TypeError` as
   * `inflect` does for the locale.
   */
  static declination(word: WordData, locale?: string): Declination | undefined {
    const language = localeOf(word, locale);
    if (!Word.isDeclined(word)) return undefined;
    const genus = word.genus?.[0];
    if (word.class !== WordClass.substantivum || genus === undefined) return word.declination;
    const plural = word.declination?.nominativ?.plural?.[genus];
    const built = nounDeclination(language, {
      text: Word.text(word),
      genus,
      ...(plural && { plural: partText(plural[plural.length - 1] as WordPart) }),
    });
    if (!built) return word.declination;
    return word.declination ? mergeDeclinations(built, word.declination) : built;
  }

  /**
   * The text of the word in the form that is asked for, in its locale, or in `request.locale` if it has none. A
   * declined word goes through `decline` with its `declination`, a conjugated word through `conjugate`, or takes the
   * nonfinite form that is asked for. Without a form that fits, and for an uninflected word, it is the unmarked text.
   * Throws a `TypeError` if neither the word nor the request has a locale, or if the one asked for has another language
   * than the word's: a `de-CH` word fits a `de-DE` request, an `en-GB` request doesn't.
   */
  static inflect(word: WordData, request: WordRequest = {}): string {
    const language = localeOf(word, request.locale);
    const declination = Word.declination(word, language);
    if (declination) {
      const form = decline(declination, language, request);
      if (form) return formText(form, request.determiner === true);
    }
    if (Word.isConjugated(word) && word.conjugation) {
      const form = request.nonfinity
        ? word.conjugation.infinite?.[request.nonfinity]
        : conjugate(word.conjugation, language, request);
      if (form) return form.join(' ');
    }
    return Word.text(word);
  }

  readonly data: WordData;

  /** Checks raw data as a word. Throws a `ZodError` if it isn't one. */
  constructor(raw: unknown) {
    this.data = WordSchema.parse(raw);
  }

  /** The text of the word in the form that is asked for. See `Word.inflect`. */
  inflect(request?: WordRequest): string {
    return Word.inflect(this.data, request);
  }

  toJSON(): WordData {
    return this.data;
  }
}
