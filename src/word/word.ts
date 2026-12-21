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

/**
 * The schema of a word: its unmarked `text`, its word class in `class`, and its `forms`, which the word class decides.
 * A declined class has a `Declination`, a conjugated class a `Conjugation`, and an uninflected class none.
 */
export const WordSchema = z.discriminatedUnion('class', [
  z.strictObject({ text, class: z.enum(declinedClasses), forms: DeclinationSchema.optional() }),
  z.strictObject({ text, class: z.enum(conjugatedClasses), forms: ConjugationSchema.optional() }),
  z.strictObject({ text, class: z.enum(uninflectedClasses) }),
]);

/** A validated word. */
export type WordData = Readonly<z.infer<typeof WordSchema>>;

/** A word of a declined class. */
export type DeclinedWordData = Extract<WordData, { readonly class: (typeof declinedClasses)[number] }>;

/** A word of a conjugated class. */
export type ConjugatedWordData = Extract<WordData, { readonly class: (typeof conjugatedClasses)[number] }>;

/** The form of a word that is wanted. */
export interface WordRequest extends DeclineRequest {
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

/**
 * A word with its word class and its grammatical forms. The word class decides how it is inflected: with `decline`,
 * with `conjugate`, or not at all.
 *
 * @example
 * const content = new Word({ text: 'Inhalt', class: 'substantivum', forms: { genitiv: { singular: { masculinum: ['des', 'Inhalts'] } } } });
 * content.inflect('de', { casus: 'genitiv', determiner: true }); // 'des Inhalts'
 * Word.inflect(content.data, 'de', { casus: 'dativ' }); // 'Inhalt'
 */
export class Word {
  /** Whether the word is of a class that is declined. */
  static isDeclined(word: WordData): word is DeclinedWordData {
    return (declinedClasses as readonly string[]).includes(word.class);
  }

  /** Whether the word is of a class that is conjugated. */
  static isConjugated(word: WordData): word is ConjugatedWordData {
    return (conjugatedClasses as readonly string[]).includes(word.class);
  }

  /**
   * The text of the word in the form that is asked for, in a language. A declined word goes through `decline`, a
   * conjugated word through `conjugate`, or takes the nonfinite form that is asked for. Without a form that fits, and
   * for an uninflected word, it is the unmarked `text`.
   */
  static inflect(word: WordData, language: string, request: WordRequest = {}): string {
    if (Word.isDeclined(word) && word.forms) {
      const form = decline(word.forms, language, request);
      if (form) return formText(form, request.determiner === true);
    }
    if (Word.isConjugated(word) && word.forms) {
      const form = request.nonfinity
        ? word.forms.infinite?.[request.nonfinity]
        : conjugate(word.forms, language, request);
      if (form) return form.join(' ');
    }
    return word.text;
  }

  readonly data: WordData;

  /** Checks raw data as a word. Throws a `ZodError` if it isn't one. */
  constructor(raw: unknown) {
    this.data = WordSchema.parse(raw);
  }

  /** The text of the word in the form that is asked for. See `Word.inflect`. */
  inflect(language: string, request?: WordRequest): string {
    return Word.inflect(this.data, language, request);
  }

  toJSON(): WordData {
    return this.data;
  }
}
