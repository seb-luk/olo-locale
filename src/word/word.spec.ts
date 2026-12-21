import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { Word, type WordData, WordSchema } from './index.js';

const content = {
  unmarked: ['Inhalt'],
  class: 'substantivum',
  genus: ['masculinum'],
} as const;

const teacher = {
  unmarked: ['Lehrer'],
  class: 'substantivum',
  declination: {
    nominativ: {
      singular: { masculinum: ['der', 'Lehrer'], femininum: ['die', 'Lehrerin'] },
      plural: { masculinum: ['die', 'Lehrer'], femininum: ['die', 'Lehrerinnen'] },
    },
  },
} as const;

const save = {
  unmarked: ['speichern'],
  class: 'verbum',
  conjugation: {
    infinite: { particip: ['gespeichert'] },
    finite: { active: { indicativ: { present: { perfect: { third: { singular: { neutrum: ['speichert'] } } } } } } },
  },
} as const;

const and = { unmarked: ['und'], class: 'coniunctio' } as const;

describe('WordSchema', () => {
  it('accepts a word of each kind of word class, with the fields of the old Word', () => {
    expect(WordSchema.safeParse(content).success).toBe(true);
    expect(WordSchema.safeParse(teacher).success).toBe(true);
    expect(WordSchema.safeParse(save).success).toBe(true);
    expect(WordSchema.safeParse(and).success).toBe(true);
    expect(WordSchema.safeParse({ unmarked: ['Künstler', 'kollektiv'], class: 'substantivum' }).success).toBe(true);
  });

  it('allows a declination only for a declined class and a conjugation only for a conjugated one', () => {
    const verbWithDeclination = WordSchema.safeParse({ ...save, declination: teacher.declination });
    expect(verbWithDeclination.error?.issues.map((issue) => issue.path)).toEqual([['declination']]);
    const nounWithConjugation = WordSchema.safeParse({ ...content, conjugation: save.conjugation });
    expect(nounWithConjugation.error?.issues.map((issue) => issue.path)).toEqual([['conjugation']]);
    expect(WordSchema.safeParse({ ...and, declination: {} }).success).toBe(false);
  });

  it('reports the path of an error in the forms', () => {
    const result = WordSchema.safeParse({ ...content, declination: { genitiv: { singular: { masculinum: [] } } } });
    expect(result.error?.issues[0]?.path).toEqual(['declination', 'genitiv', 'singular', 'masculinum']);
  });

  it('rejects unknown word classes and genders, empty texts and extra keys', () => {
    expect(WordSchema.safeParse({ unmarked: ['Inhalt'], class: 'noun' }).success).toBe(false);
    expect(WordSchema.safeParse({ unmarked: [], class: 'substantivum' }).success).toBe(false);
    expect(WordSchema.safeParse({ unmarked: [''], class: 'substantivum' }).success).toBe(false);
    expect(WordSchema.safeParse({ ...content, genus: ['male'] }).success).toBe(false);
    expect(WordSchema.safeParse({ ...content, genus: [] }).success).toBe(false);
    expect(WordSchema.safeParse({ ...content, declination: { nominative: {} } }).success).toBe(false);
    expect(WordSchema.safeParse({ ...content, text: 'Inhalt' }).success).toBe(false);
  });

  it('reads the locale as a tag in canonical form, and rejects text that is no tag', () => {
    expect(WordSchema.parse({ ...content, locale: 'de_ch' }).locale).toBe('de-CH');
    expect(WordSchema.parse({ ...content, locale: 'DE' }).locale).toBe('de');
    expect(WordSchema.safeParse({ ...content, locale: 'not a tag' }).error?.issues[0]?.path).toEqual(['locale']);
    expect(WordSchema.safeParse({ ...content, locale: '' }).success).toBe(false);
    expect(WordSchema.parse(content).locale).toBeUndefined();
  });

  it('gives a JSON Schema for editors', () => {
    expect(z.toJSONSchema(WordSchema, { io: 'input' })).toHaveProperty('properties.unmarked');
  });
});

describe('Word', () => {
  it('checks raw data in the constructor, and gives equal data through toJSON', () => {
    const word = new Word({ ...teacher, locale: 'de_DE' });
    expect(word.data.locale).toBe('de-DE');
    expect(new Word(word.toJSON()).data).toEqual(word.data);
    expect(JSON.parse(JSON.stringify(word))).toEqual({ ...teacher, locale: 'de-DE' });
    expect(() => new Word({ unmarked: ['Inhalt'] })).toThrow(z.ZodError);
  });

  it('keeps its data plain', () => {
    const { data } = new Word(teacher);
    expect(Object.getPrototypeOf(data)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(data.declination?.nominativ)).toBe(Object.prototype);
  });

  it('joins the parts of the unmarked form', () => {
    expect(Word.text({ unmarked: ['Künstler', 'kollektiv'], class: 'substantivum' })).toBe('Künstlerkollektiv');
  });

  it('builds the forms of a noun with a genus by the rules of its language', () => {
    expect(Word.inflect(content, { locale: 'de', casus: 'genitiv', determiner: true })).toBe('des Inhalts');
    expect(Word.inflect(content, { locale: 'de', casus: 'dativ', count: 3 })).toBe('Inhalten');
    expect(new Word(content).inflect({ locale: 'de', numerus: 'plural', determiner: true })).toBe('die Inhalte');
    expect(
      Word.inflect({ unmarked: ['request'], class: 'substantivum', genus: ['neutrum'] }, { locale: 'en', count: 2 }),
    ).toBe('requests');
  });

  it('takes an irregular plural from the nominative plural of the declination', () => {
    const tree = {
      unmarked: ['Baum'],
      class: 'substantivum',
      genus: ['masculinum'],
      declination: { nominativ: { plural: { masculinum: ['die', 'Bäume'] } } },
    } as const;
    expect(Word.inflect(tree, { locale: 'de', count: 2 })).toBe('Bäume');
    expect(Word.inflect(tree, { locale: 'de', casus: 'dativ', count: 2, determiner: true })).toBe('den Bäumen');
  });

  it('replaces the cells of the rules with the ones in the declination', () => {
    const human = {
      unmarked: ['Mensch'],
      class: 'substantivum',
      genus: ['masculinum'],
      declination: {
        nominativ: { plural: { masculinum: ['die', 'Menschen'] } },
        genitiv: { singular: { masculinum: ['des', 'Menschen'] } },
      },
    } as const;
    expect(Word.inflect(human, { locale: 'de', casus: 'genitiv' })).toBe('Menschen');
    expect(Word.inflect(human, { locale: 'de', casus: 'accusativ', determiner: true })).toBe('den Mensch');
    expect(Word.declination(human, 'de')?.genitiv?.plural).toEqual({ masculinum: ['der', 'Menschen'] });
  });

  it('uses the declination as it is for a noun without a genus, and builds a gender-inclusive form', () => {
    expect(Word.inflect(teacher, { locale: 'de', count: 2 })).toBe('Lehrer:innen');
    expect(Word.inflect(teacher, { locale: 'de', genus: 'femininum', inclusive: false })).toBe('Lehrerin');
    expect(Word.inflect({ unmarked: ['Inhalt'], class: 'substantivum' }, { locale: 'de', count: 3 })).toBe('Inhalt');
  });

  it('inflects in the locale of the word, or in the one asked for if it has none', () => {
    const german = { ...content, locale: 'de-CH' } as const;
    expect(Word.inflect(german, { casus: 'genitiv' })).toBe('Inhalts');
    expect(new Word(german).inflect({ casus: 'dativ', count: 3 })).toBe('Inhalten');
    expect(Word.declination(german)?.genitiv?.singular).toEqual({ masculinum: ['des', 'Inhalts'] });
    expect(Word.inflect(content, { locale: 'de_DE', count: 2 })).toBe('Inhalte');
  });

  it('accepts a locale of the same language as the word, in any form', () => {
    const german = { ...content, locale: 'de-CH' } as const;
    expect(Word.inflect(german, { locale: 'de-DE', count: 2 })).toBe('Inhalte');
    expect(Word.inflect(german, { locale: 'DE', casus: 'genitiv' })).toBe('Inhalts');
    expect(Word.declination(german, 'de-AT')?.dativ?.plural).toEqual({ masculinum: ['den', 'Inhalten'] });
  });

  it('throws a TypeError for a locale of another language than the word', () => {
    const german = { ...content, locale: 'de-CH' } as const;
    expect(() => Word.inflect(german, { locale: 'en-GB' })).toThrow(
      new TypeError('The word "Inhalt" is in "de-CH", which doesn\'t fit the locale "en-GB".'),
    );
    expect(() => new Word(german).inflect({ locale: 'fr' })).toThrow(TypeError);
    expect(() => Word.declination(german, 'en')).toThrow(TypeError);
  });

  it('throws a TypeError without any locale, or for text that is no tag', () => {
    expect(() => Word.inflect(content)).toThrow(
      new TypeError('The word "Inhalt" has no locale, and none was asked for.'),
    );
    expect(() => Word.declination(content)).toThrow(TypeError);
    expect(() => Word.inflect(content, { locale: 'not a tag' })).toThrow(
      new TypeError('"not a tag" isn\'t a language tag.'),
    );
  });

  it('conjugates a verb, or takes the nonfinite form that is asked for', () => {
    expect(Word.inflect(save, { locale: 'de', person: 'third' })).toBe('speichert');
    expect(Word.inflect(save, { locale: 'de', nonfinity: 'particip' })).toBe('gespeichert');
  });

  it('gives the unmarked text without a form that fits, and for an uninflected word', () => {
    expect(Word.inflect(save, { locale: 'de', nonfinity: 'gerundus' })).toBe('speichern');
    expect(Word.inflect(and, { locale: 'de', casus: 'dativ' })).toBe('und');
    expect(Word.declination({ unmarked: ['groß'], class: 'adiectivum' }, 'de')).toBeUndefined();
  });

  it('works without an instance, passed around without its class', () => {
    const words: WordData[] = [content, save, and];
    expect(words.filter(Word.isDeclined)).toEqual([content]);
    expect(words.filter(Word.isConjugated)).toEqual([save]);
    expect(words.map((word) => Word.inflect(word, { locale: 'de' }))).toEqual(['Inhalt', 'speichern', 'und']);
  });
});
