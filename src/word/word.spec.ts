import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import { type ConjugatedWordData, type DeclinedWordData, Word, type WordData, WordSchema } from './index.js';

const content = {
  text: 'Inhalt',
  class: 'substantivum',
  forms: {
    nominativ: { singular: { masculinum: ['der', 'Inhalt'] }, plural: { masculinum: ['die', 'Inhalte'] } },
    genitiv: { singular: { masculinum: ['des', 'Inhalts'] } },
  },
} as const;

const teacher = {
  text: 'Lehrer',
  class: 'substantivum',
  forms: {
    nominativ: {
      singular: { masculinum: ['der', 'Lehrer'], femininum: ['die', 'Lehrerin'] },
      plural: { masculinum: ['die', 'Lehrer'], femininum: ['die', 'Lehrerinnen'] },
    },
  },
} as const;

const save = {
  text: 'speichern',
  class: 'verbum',
  forms: {
    infinite: { particip: ['gespeichert'] },
    finite: { active: { indicativ: { present: { perfect: { third: { singular: { neutrum: ['speichert'] } } } } } } },
  },
} as const;

describe('WordSchema', () => {
  it('accepts a word of each kind of word class', () => {
    expect(WordSchema.safeParse(content).success).toBe(true);
    expect(WordSchema.safeParse(save).success).toBe(true);
    expect(WordSchema.safeParse({ text: 'und', class: 'coniunctio' }).success).toBe(true);
    expect(WordSchema.safeParse({ text: 'Inhalt', class: 'substantivum' }).success).toBe(true);
  });

  it('checks the forms by the word class, with the path of each error', () => {
    const verbWithDeclination = WordSchema.safeParse({ ...content, class: 'verbum' });
    expect(verbWithDeclination.success).toBe(false);
    expect(WordSchema.safeParse({ text: 'und', class: 'coniunctio', forms: {} }).success).toBe(false);

    const result = WordSchema.safeParse({ ...content, forms: { genitiv: { singular: { masculinum: [] } } } });
    expect(result.error?.issues[0]?.path).toEqual(['forms', 'genitiv', 'singular', 'masculinum']);
  });

  it('rejects unknown word classes, categories, empty texts and extra keys', () => {
    expect(WordSchema.safeParse({ text: 'Inhalt', class: 'noun' }).success).toBe(false);
    expect(WordSchema.safeParse({ text: '', class: 'substantivum' }).success).toBe(false);
    expect(WordSchema.safeParse({ ...content, forms: { nominative: {} } }).success).toBe(false);
    expect(WordSchema.safeParse({ ...content, note: 'x' }).success).toBe(false);
  });

  it('gives a JSON Schema for editors', () => {
    expect(z.toJSONSchema(WordSchema, { io: 'input' })).toHaveProperty('oneOf');
  });
});

describe('Word', () => {
  it('checks raw data in the constructor, and gives equal data through toJSON', () => {
    const word = new Word(content);
    expect(new Word(word.toJSON()).data).toEqual(word.data);
    expect(JSON.parse(JSON.stringify(word))).toEqual(content);
    expect(() => new Word({ text: 'Inhalt' })).toThrow(z.ZodError);
  });

  it('keeps its data plain', () => {
    const { data } = new Word(content);
    expect(Object.getPrototypeOf(data)).toBe(Object.prototype);
    expect(data.class === 'substantivum' && Object.getPrototypeOf(data.forms?.genitiv)).toBe(Object.prototype);
  });

  it('declines a declined word, with or without its determiner', () => {
    expect(Word.inflect(content, 'de', { casus: 'genitiv' })).toBe('Inhalts');
    expect(Word.inflect(content, 'de', { casus: 'genitiv', determiner: true })).toBe('des Inhalts');
    expect(Word.inflect(content, 'de', { count: 3, determiner: true })).toBe('die Inhalte');
    expect(new Word(content).inflect('de', { numerus: 'plural' })).toBe('Inhalte');
  });

  it('builds a gender-inclusive form, unless it is turned off', () => {
    expect(Word.inflect(teacher, 'de', { count: 2 })).toBe('Lehrer:innen');
    expect(Word.inflect(teacher, 'de', { genus: 'femininum', inclusive: false })).toBe('Lehrerin');
  });

  it('conjugates a verb, or takes the nonfinite form that is asked for', () => {
    expect(Word.inflect(save, 'de', { person: 'third' })).toBe('speichert');
    expect(Word.inflect(save, 'de', { nonfinity: 'particip' })).toBe('gespeichert');
  });

  it('gives the unmarked text without a form that fits, and for an uninflected word', () => {
    expect(Word.inflect(save, 'de', { nonfinity: 'gerundus' })).toBe('speichern');
    expect(Word.inflect({ text: 'Inhalt', class: 'substantivum' }, 'de', { casus: 'dativ' })).toBe('Inhalt');
    expect(Word.inflect({ text: 'und', class: 'coniunctio' }, 'de', { casus: 'dativ' })).toBe('und');
  });

  it('works without an instance, passed around without its class', () => {
    const words: WordData[] = [content, save, { text: 'und', class: 'coniunctio' }];
    expect(words.filter(Word.isDeclined)).toEqual([content]);
    expect(words.filter(Word.isConjugated)).toEqual([save]);
    expect(words.map((word) => Word.inflect(word, 'de'))).toEqual(['Inhalt', 'speichern', 'und']);
  });

  it('narrows the forms by the word class', () => {
    const word = new Word(content).data;
    if (Word.isDeclined(word)) expectTypeOf(word).toEqualTypeOf<DeclinedWordData>();
    if (Word.isConjugated(word)) expectTypeOf(word.forms).toEqualTypeOf<ConjugatedWordData['forms']>();
  });
});
