import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  Casus,
  type Conjugation,
  conjugate,
  type Declination,
  decline,
  Genus,
  genderInclusive,
  isCasus,
  isGenus,
  isNonfinity,
  isNumerus,
  isWordClass,
  Nonfinity,
  type Numerus,
  nounDeclination,
  numerusFor,
  reduceInflection,
  WordClass,
} from './index.js';

describe('categories', () => {
  it('uses the lowercase Latin names of the old enums, as keys and as values', () => {
    expect(Genus.femininum).toBe('femininum');
    expect(Casus.nominativ).toBe('nominativ');
    expect(Object.values(Nonfinity)).toEqual(['infinitiv', 'particip', 'gerundus', 'auxiliar']);
    expect(WordClass.verbum).toBe('verbum');
    for (const category of [Genus, Casus, Nonfinity, WordClass]) {
      expect(Object.entries(category).every(([key, value]) => key === value)).toBe(true);
    }
  });

  it('checks values with guards', () => {
    expect(isGenus('femininum')).toBe(true);
    expect(isGenus('FEMININUM')).toBe(false);
    expect(isNumerus('distributivePlural')).toBe(true);
    expect(isCasus(undefined)).toBe(false);
    expect(isNonfinity(0)).toBe(false);
    expect(['dativ', 'x'].filter(isCasus)).toEqual(['dativ']);
    expect(isWordClass('substantivum')).toBe(true);
    expect(isWordClass('NOUN')).toBe(false);
  });
});

describe('reduceInflection', () => {
  it('maps each category to a form German has', () => {
    expect(
      reduceInflection('de', {
        casus: 'vocativ',
        numerus: 'dual',
        genus: 'animatus',
        modus: 'imperative',
        aspect: 'progressive',
        tempus: 'plusquamperfect',
      }),
    ).toEqual({
      casus: 'accusativ',
      numerus: 'plural',
      genus: 'neutrum',
      modus: 'indicativ',
      aspect: 'perfect',
      tempus: 'plusquamperfect',
    });
  });

  it('maps each category to a form English has', () => {
    expect(
      reduceInflection('en', {
        casus: 'dativ',
        genus: 'femininum',
        modus: 'jussiv',
        tempus: 'plusquamperfect',
        aspect: 'progressive',
      }),
    ).toEqual({ casus: 'accusativ', genus: 'neutrum', modus: 'imperative', tempus: 'past', aspect: 'progressive' });
  });

  it('accepts a tag and ignores its case', () => {
    expect(reduceInflection('DE-ch', { casus: 'locativ' })).toEqual({ casus: 'accusativ' });
    expect(reduceInflection('en_GB', { numerus: 'trial' })).toEqual({ numerus: 'plural' });
  });

  it('leaves a language without rules, and other fields, unchanged', () => {
    const inflection = { casus: 'vocativ', numerus: 'dual', count: 2 } as const;
    expect(reduceInflection('pl', inflection)).toEqual(inflection);
    expect(reduceInflection('de', inflection)).toEqual({ casus: 'accusativ', numerus: 'plural', count: 2 });
  });

  it('types the result by category, not by the given literal', () => {
    expectTypeOf(reduceInflection('de', { numerus: 'dual' } as const).numerus).toEqualTypeOf<Numerus>();
  });
});

describe('numerusFor', () => {
  it.each([
    ['de', 0, 'plural'],
    ['de', 1, 'singular'],
    ['de', 1.5, 'plural'],
    ['de', 2, 'plural'],
    ['de', 21, 'plural'],
    ['en', 0, 'plural'],
    ['en', 1, 'singular'],
    ['en', 2, 'plural'],
    ['fr', 0, 'singular'],
    ['fr', 1.5, 'singular'],
    ['fr', 2, 'plural'],
    ['ru', 1, 'singular'],
    ['ru', 2, 'paucal'],
    ['ru', 5, 'plural'],
    ['ru', 21, 'singular'],
    ['sl', 2, 'dual'],
    ['de-CH', 1, 'singular'],
  ])('gives %s %d the numerus %s', (language, count, numerus) => {
    expect(numerusFor(language, count)).toBe(numerus);
  });

  it('throws a RangeError for an invalid language', () => {
    expect(() => numerusFor('not a tag', 1)).toThrow(RangeError);
  });
});

describe('genderInclusive', () => {
  it.each([
    [['Lehrerin'], ['Lehrer'], ['Lehrer:in']],
    [['Studentin'], ['Student'], ['Student:in']],
    [['Witwe'], ['Witwer'], ['Witwe:r']],
    [['Kollegin'], ['Kollege'], ['Kollege/Kollegin']],
    [['Ärztin'], ['Arzt'], ['Arzt/Ärztin']],
    [['Frau'], ['Mann'], ['Mann/Frau']],
    [
      ['die', 'Lehrerin'],
      ['der', 'Lehrer'],
      ['der/die', 'Lehrer:in'],
    ],
    [
      ['die', 'Kollegin'],
      ['der', 'Kollege'],
      ['der/die', 'Kollege/Kollegin'],
    ],
  ] as const)('joins %j and %j into %j', (female, male, result) => {
    expect(genderInclusive('de', female, male)).toEqual(result);
  });

  it('keeps identical forms and parts as they are', () => {
    expect(genderInclusive('de', ['Kind'], ['Kind'])).toEqual(['Kind']);
    expect(genderInclusive('de', ['die', 'Lehrerinnen'], ['die', 'Lehrer'])).toEqual(['die', 'Lehrer:innen']);
  });

  it('does not treat an empty form as the start of the other', () => {
    expect(genderInclusive('de', [''], ['Mann'])).toEqual(['Mann/']);
    expect(genderInclusive('de', ['Frau'], [''])).toEqual(['/Frau']);
  });

  it('joins compound nouns part by part, decided by the first part that differs', () => {
    expect(genderInclusive('de', [['Leh', 'rerin']], [['Leh', 'rer']])).toEqual(['Lehrer:in']);
    expect(genderInclusive('de', [['Studen', 'tin']], [['Studen', 't']])).toEqual(['Student:in']);
    expect(genderInclusive('de', [['Kolleg', 'in']], [['Kolleg', 'e']])).toEqual(['Kollege/in']);
    expect(genderInclusive('de', [['Studentinnen', 'kollektiv']], [['Studenten', 'kollektiv']])).toEqual([
      'Studenten/Studentinnenkollektiv',
    ]);
    expect(genderInclusive('de', ['die', ['Künstlerinnen', 'kollektiv']], ['das', ['Künstler', 'kollektiv']])).toEqual([
      'das/die',
      'Künstler:innenkollektiv',
    ]);
  });

  it('does not apply the strategy of one part to a part it does not fit', () => {
    expect(genderInclusive('de', [['Lehrerin', 'Ärztin']], [['Lehrer', 'Arzt']])).toEqual(['Lehrer:inArzt/Ärztin']);
  });

  it('takes the dividers per call, without changing other calls', () => {
    expect(
      genderInclusive('de', ['die', 'Lehrerin'], ['der', 'Lehrer'], { suffixDivider: '*', wordDivider: '|' }),
    ).toEqual(['der|die', 'Lehrer*in']);
    expect(genderInclusive('de', ['Lehrerin'], ['Lehrer'])).toEqual(['Lehrer:in']);
  });

  it('returns undefined if the forms have a different structure', () => {
    expect(genderInclusive('de', ['die', 'Lehrerin'], ['Lehrer'])).toBeUndefined();
    expect(genderInclusive('de', [['Lehrer', 'in']], ['Lehrer'])).toBeUndefined();
    expect(genderInclusive('de', [['a', 'b']], [['c', 'd', 'e']])).toBeUndefined();
    expect(genderInclusive('de', ['die', ['a', 'b']], ['der', 'ab'])).toBeUndefined();
  });

  it('accepts a tag, and returns undefined for a language without rules', () => {
    expect(genderInclusive('de-AT', ['Lehrerin'], ['Lehrer'])).toEqual(['Lehrer:in']);
    expect(genderInclusive('en', ['actress'], ['actor'])).toBeUndefined();
    expect(genderInclusive('fr', ['enseignante'], ['enseignant'])).toBeUndefined();
  });
});

const teacher: Declination = {
  nominativ: {
    singular: { masculinum: ['der', 'Lehrer'], femininum: ['die', 'Lehrerin'] },
    plural: { masculinum: ['die', 'Lehrer'], femininum: ['die', 'Lehrerinnen'] },
  },
  dativ: {
    plural: { masculinum: ['den', 'Lehrern'], femininum: ['den', 'Lehrerinnen'] },
  },
};

const tree: Declination = {
  nominativ: { singular: { masculinum: ['der', 'Baum'] }, plural: { masculinum: ['die', 'Bäume'] } },
  dativ: { singular: { masculinum: ['dem', 'Baum'] }, plural: { masculinum: ['den', 'Bäumen'] } },
  accusativ: { singular: { masculinum: ['den', 'Baum'] } },
};

describe('decline', () => {
  it('chooses the form for a count', () => {
    expect(decline(tree, 'de', { count: 1 })).toEqual(['der', 'Baum']);
    expect(decline(tree, 'de', { count: 0 })).toEqual(['die', 'Bäume']);
    expect(decline(tree, 'de', { count: 1.5 })).toEqual(['die', 'Bäume']);
    expect(decline(tree, 'de', { count: 21, casus: 'dativ' })).toEqual(['den', 'Bäumen']);
  });

  it('prefers a given numerus over the count, and reduces it', () => {
    expect(decline(tree, 'de', { numerus: 'singular', count: 5 })).toEqual(['der', 'Baum']);
    expect(decline(tree, 'de', { numerus: 'dual' })).toEqual(['die', 'Bäume']);
  });

  it('reduces the case, and takes the nominative singular without request', () => {
    expect(decline(tree, 'de', { casus: 'locativ', count: 1 })).toEqual(['den', 'Baum']);
    expect(decline(tree, 'de')).toEqual(['der', 'Baum']);
  });

  it('builds a gender-inclusive form without a genus or with a male or female one', () => {
    expect(decline(teacher, 'de', { count: 3, casus: 'dativ' })).toEqual(['den', 'Lehrern/Lehrerinnen']);
    expect(decline(teacher, 'de', { count: 1 })).toEqual(['der/die', 'Lehrer:in']);
    expect(decline(teacher, 'de', { count: 1, genus: 'femininum' })).toEqual(['der/die', 'Lehrer:in']);
    expect(decline(teacher, 'de', { count: 2, genus: 'masculinum', suffixDivider: '*' })).toEqual([
      'die',
      'Lehrer*innen',
    ]);
  });

  it('takes the requested genus if inclusive is false, or the genus is neither male nor female', () => {
    expect(decline(teacher, 'de', { count: 1, genus: 'femininum', inclusive: false })).toEqual(['die', 'Lehrerin']);
    expect(decline(teacher, 'de', { count: 3, genus: 'masculinum', inclusive: false })).toEqual(['die', 'Lehrer']);
    expect(decline(teacher, 'de', { count: 1, genus: 'neutrum' })).toEqual(['die', 'Lehrerin']);
  });

  it('takes the first genus in the order of Genus if the requested one is missing', () => {
    expect(decline(teacher, 'de', { inclusive: false })).toEqual(['die', 'Lehrerin']);
    expect(decline(tree, 'de', { genus: 'femininum' })).toEqual(['der', 'Baum']);
  });

  it('falls back to the nominative singular', () => {
    expect(decline(teacher, 'de', { casus: 'genitiv', count: 1, inclusive: false, genus: 'masculinum' })).toEqual([
      'der',
      'Lehrer',
    ]);
    expect(decline({ nominativ: { singular: { neutrum: ['Kind'] } } }, 'de', { count: 4, casus: 'dativ' })).toEqual([
      'Kind',
    ]);
  });

  it('returns undefined if the declination has no form', () => {
    expect(decline({}, 'de', { count: 2 })).toBeUndefined();
    expect(decline({ dativ: { plural: { masculinum: ['den', 'Bäumen'] } } }, 'de', { count: 1 })).toBeUndefined();
  });

  it('uses the plural rules and reductions of each language', () => {
    const englishTeacher: Declination = {
      nominativ: { singular: { neutrum: ['the', 'teacher'] }, plural: { neutrum: ['the', 'teachers'] } },
    };
    expect(decline(englishTeacher, 'en', { count: 0 })).toEqual(['the', 'teachers']);
    expect(decline(englishTeacher, 'en', { count: 1, genus: 'femininum' })).toEqual(['the', 'teacher']);

    const book: Declination = {
      nominativ: { singular: { masculinum: ['livre'] }, plural: { masculinum: ['livres'] } },
    };
    expect(decline(book, 'fr', { count: 0 })).toEqual(['livre']);
    expect(decline(book, 'fr', { count: 2 })).toEqual(['livres']);

    const russianBook: Declination = {
      nominativ: { singular: { femininum: ['книга'] } },
      genitiv: {
        singular: { femininum: ['книги'] },
        paucal: { femininum: ['книги'] },
        plural: { femininum: ['книг'] },
      },
    };
    expect(decline(russianBook, 'ru', { count: 21 })).toEqual(['книга']);
    expect(decline(russianBook, 'ru', { count: 3, casus: 'genitiv' })).toEqual(['книги']);
    expect(decline(russianBook, 'ru', { count: 5, casus: 'genitiv' })).toEqual(['книг']);
  });
});

const sein: Conjugation = {
  infinite: { infinitiv: ['sein'] },
  finite: {
    active: {
      indicativ: {
        present: {
          perfect: {
            first: { singular: { neutrum: ['bin'] }, plural: { neutrum: ['sind'] } },
            third: { singular: { neutrum: ['ist'] }, plural: { neutrum: ['sind'] } },
          },
        },
        past: { perfect: { first: { singular: { neutrum: ['war'] } } } },
      },
    },
  },
};

const go: Conjugation = {
  finite: {
    active: {
      indicativ: {
        present: {
          stative: { first: { singular: { neutrum: ['go'] } }, third: { singular: { neutrum: ['goes'] } } },
          progressive: { first: { singular: { neutrum: ['am', 'going'] } } },
        },
      },
    },
  },
};

describe('conjugate', () => {
  it('chooses the form for a person and a count', () => {
    expect(conjugate(sein, 'de', { person: 'third', count: 1 })).toEqual(['ist']);
    expect(conjugate(sein, 'de', { person: 'third', count: 2 })).toEqual(['sind']);
    expect(conjugate(go, 'en', { person: 'third', count: 1 })).toEqual(['goes']);
    expect(conjugate(go, 'en', { aspect: 'progressive' })).toEqual(['am', 'going']);
  });

  it('reduces the defaults too, so German forms stored under the perfect aspect are found', () => {
    expect(conjugate(sein, 'de')).toEqual(['bin']);
  });

  it('gives up genus, numerus, person, aspect, tense, mood and voice in that order', () => {
    expect(conjugate(sein, 'de', { person: 'third', count: 2, genus: 'femininum' })).toEqual(['sind']);
    expect(conjugate(sein, 'de', { tempus: 'past', person: 'third', count: 2 })).toEqual(['war']);
    expect(conjugate(sein, 'de', { tempus: 'future', person: 'second' })).toEqual(['bin']);
    expect(conjugate(sein, 'de', { voice: 'passive', modus: 'coniunctivus' })).toEqual(['bin']);
  });

  it('returns undefined if the conjugation has no form', () => {
    expect(conjugate({}, 'de')).toBeUndefined();
    expect(conjugate({ infinite: { infinitiv: ['sein'] } }, 'de')).toBeUndefined();
  });
});

describe('nounDeclination', () => {
  it('declines a German noun by its genus, with the definite article', () => {
    const content = nounDeclination('de-DE', { text: 'Inhalt', genus: 'masculinum' });
    expect(content).toEqual({
      nominativ: { singular: { masculinum: ['der', 'Inhalt'] }, plural: { masculinum: ['die', 'Inhalte'] } },
      genitiv: { singular: { masculinum: ['des', 'Inhalts'] }, plural: { masculinum: ['der', 'Inhalte'] } },
      dativ: { singular: { masculinum: ['dem', 'Inhalt'] }, plural: { masculinum: ['den', 'Inhalten'] } },
      accusativ: { singular: { masculinum: ['den', 'Inhalt'] }, plural: { masculinum: ['die', 'Inhalte'] } },
    });
    expect(nounDeclination('de', { text: 'Aktion', genus: 'femininum' })?.genitiv).toEqual({
      singular: { femininum: ['der', 'Aktion'] },
      plural: { femininum: ['der', 'Aktionen'] },
    });
    expect(nounDeclination('de', { text: 'Haus', genus: 'neutrum' })?.genitiv?.singular).toEqual({
      neutrum: ['des', 'Hauses'],
    });
  });

  it('builds regular German plurals, and takes an irregular one as given', () => {
    const plural = (text: string, genus: Genus, given?: string) =>
      nounDeclination('de', { text, genus, ...(given && { plural: given }) })?.nominativ?.plural?.[genus]?.[1];
    expect(plural('Anfrage', 'femininum')).toBe('Anfragen');
    expect(plural('Änderung', 'femininum')).toBe('Änderungen');
    expect(plural('Lehrerin', 'femininum')).toBe('Lehrerinnen');
    expect(plural('Regel', 'femininum')).toBe('Regeln');
    expect(plural('Lehrer', 'masculinum')).toBe('Lehrer');
    expect(plural('Ende', 'neutrum')).toBe('Enden');
    expect(plural('Baum', 'masculinum', 'Bäume')).toBe('Bäume');
    expect(nounDeclination('de', { text: 'Baum', genus: 'masculinum', plural: 'Bäume' })?.dativ?.plural).toEqual({
      masculinum: ['den', 'Bäumen'],
    });
  });

  it('declines an English noun without a genus', () => {
    const plural = (text: string) => nounDeclination('en-GB', { text })?.nominativ?.plural?.neutrum;
    expect(nounDeclination('en', { text: 'request' })?.nominativ?.singular).toEqual({ neutrum: ['the', 'request'] });
    expect(plural('request')).toEqual(['the', 'requests']);
    expect(plural('box')).toEqual(['the', 'boxes']);
    expect(plural('entity')).toEqual(['the', 'entities']);
    expect(plural('day')).toEqual(['the', 'days']);
    expect(nounDeclination('en', { text: 'child', plural: 'children' })?.accusativ?.plural).toEqual({
      neutrum: ['the', 'children'],
    });
  });

  it('gives undefined without rules, or without the genus German needs', () => {
    expect(nounDeclination('de', { text: 'Inhalt' })).toBeUndefined();
    expect(nounDeclination('de', { text: 'Kind', genus: 'communis' })).toBeUndefined();
    expect(nounDeclination('fr', { text: 'contenu', genus: 'masculinum' })).toBeUndefined();
  });

  it('gives a declination that decline reads', () => {
    const content = nounDeclination('de', { text: 'Inhalt', genus: 'masculinum' });
    expect(content && decline(content, 'de', { casus: 'dativ', count: 3 })).toEqual(['den', 'Inhalten']);
  });
});
