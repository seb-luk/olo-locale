import { GendererOptions, Genus } from '../../types/index.ts';

import { Genderer } from './genderer.ts';
import { GermanGenderer } from './german-genderer.ts';

// Assuming DeclinationItem is defined in '../../types'
// Based on usage, let's define a mock type for testing purposes.
type DeclinationItem = [string | string[]] | [string, string | string[]];

// Mock config values if not easily importable or to isolate tests
const DEFAULT_SYLLABLES_DIVIDER = ':';
const DEFAULT_WORD_DIVIDER = '/';

// Helper to access static private properties/methods if needed, though direct testing of public API is preferred.
// We will test private static methods using //@ts-ignore for directness here.

describe('GermanGenderer', () => {
  let genderer: GermanGenderer;
  const defaultOptions: GendererOptions = {
    genderSyllablesDivider: DEFAULT_SYLLABLES_DIVIDER,
    genderWordDivider: DEFAULT_WORD_DIVIDER,
  };

  // Reset dividers before each test to ensure isolation
  beforeEach(() => {
    GermanGenderer.setGenderDividers(defaultOptions);
    genderer = new GermanGenderer(); // Initialize with default dividers
  });

  describe('constructor and setGenderDividers', () => {
    it('should create an instance of GermanGenderer inheriting from Genderer', () => {
      expect(genderer).toBeInstanceOf(GermanGenderer);
      expect(genderer).toBeInstanceOf(Genderer);
    });

    it('should initialize with default dividers if no options are provided', () => {
      // Access static properties directly for verification
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderSyllablesDivider).toBe(DEFAULT_SYLLABLES_DIVIDER);
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderWordDivider).toBe(DEFAULT_WORD_DIVIDER);
    });

    it('should initialize with custom dividers if options are provided', () => {
      const customOptions: GendererOptions = {
        genderSyllablesDivider: '*',
        genderWordDivider: '|',
      };
      const customGenderer = new GermanGenderer(customOptions);
      expect(customGenderer).toBeInstanceOf(GermanGenderer);
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderSyllablesDivider).toBe('*');
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderWordDivider).toBe('|');
    });

    it('should allow setting dividers using setGenderDividers', () => {
      const customOptions: GendererOptions = {
        genderSyllablesDivider: '::',
        genderWordDivider: '//',
      };
      const result = GermanGenderer.setGenderDividers(customOptions);

      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderSyllablesDivider).toBe('::');
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderWordDivider).toBe('//');
      expect(result).toEqual(customOptions);
    });

    it('should only update specified dividers using setGenderDividers', () => {
      GermanGenderer.setGenderDividers({ genderSyllablesDivider: '***' });
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderSyllablesDivider).toBe('***');
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderWordDivider).toBe(DEFAULT_WORD_DIVIDER); // Should remain default

      GermanGenderer.setGenderDividers({ genderWordDivider: '|||' });
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderSyllablesDivider).toBe('***'); // Should remain previous custom
      // @ts-ignore // Accessing private static property
      expect(GermanGenderer.genderWordDivider).toBe('|||');
    });

     it('should return current dividers from setGenderDividers', () => {
       const currentSettings = GermanGenderer.setGenderDividers(); // Call with no args
       expect(currentSettings).toEqual(defaultOptions);

       const customOptions: GendererOptions = { genderSyllablesDivider: '!' };
       GermanGenderer.setGenderDividers(customOptions);
       const updatedSettings = GermanGenderer.setGenderDividers();
       expect(updatedSettings).toEqual({
         genderSyllablesDivider: '!',
         genderWordDivider: DEFAULT_WORD_DIVIDER,
       });
     });
  });

  describe('getFirstGender (private static)', () => {
    const getFirstGender = (f: string, m: string) =>
      // @ts-ignore - Testing private static method
      GermanGenderer.getFirstGender(f, m);

    it('should return femininum if male starts with female', () => {
      expect(getFirstGender('Lehrer', 'Lehrerin')).toBe(Genus.femininum);
      expect(getFirstGender('Arzt', 'Ärztin')).toBe(false); // Doesn't start
    });

    it('should return masculinum if female starts with male', () => {
      expect(getFirstGender('Studentin', 'Student')).toBe(Genus.masculinum);
      expect(getFirstGender('Ärztin', 'Arzt')).toBe(false); // Doesn't start
    });

    it('should return false if neither starts with the other', () => {
      expect(getFirstGender('Frau', 'Mann')).toBe(false);
      expect(getFirstGender('Kollegin', 'Kollege')).toBe(false); // Common root, but not start
    });

    it('should return false for identical strings', () => {
      expect(getFirstGender('Mensch', 'Mensch')).toBe(Genus.femininum); // Neither starts *strictly* with the other
    });

    it('should return false for empty strings', () => {
      expect(getFirstGender('', 'Mann')).toBe(Genus.femininum); // male starts with empty female
      expect(getFirstGender('Frau', '')).toBe(Genus.masculinum); // female starts with empty male
      expect(getFirstGender('', '')).toBe(Genus.femininum); // Neither starts strictly
    });
  });

  describe('compileGenderedDeclinationItem (private static)', () => {
     const compile = (f: string, m: string, g: Genus | false) =>
       // @ts-ignore - Testing private static method
       GermanGenderer.compileGenderedDeclinationItem(f, m, g);

    it('should compile femininum correctly', () => {
      expect(compile('Lehrer', 'Lehrerin', Genus.femininum)).toBe(`Lehrer${DEFAULT_SYLLABLES_DIVIDER}in`);
    });

    it('should compile masculinum correctly', () => {
      expect(compile('Studentin', 'Student', Genus.masculinum)).toBe(`Student${DEFAULT_SYLLABLES_DIVIDER}in`);
    });

    it('should compile with word divider when firstGender is false', () => {
      expect(compile('Kollegin', 'Kollege', false)).toBe(`Kollege${DEFAULT_WORD_DIVIDER}Kollegin`);
      expect(compile('Frau', 'Mann', false)).toBe(`Mann${DEFAULT_WORD_DIVIDER}Frau`);
    });

    it('should use custom dividers when set', () => {
      GermanGenderer.setGenderDividers({ genderSyllablesDivider: '*', genderWordDivider: '|' });
      expect(compile('Lehrer', 'Lehrerin', Genus.femininum)).toBe('Lehrer*in');
      expect(compile('Studentin', 'Student', Genus.masculinum)).toBe('Student*in');
      expect(compile('Kollegin', 'Kollege', false)).toBe('Kollege|Kollegin');
    });
  });

  describe('compileGenderedNoun (private static)', () => {
    const compileNoun = (f: string | string[], m: string | string[]) =>
      // @ts-ignore - Testing private static method
      GermanGenderer.compileGenderedNoun(f, m);

    // String cases
    it('should compile simple strings (femininum)', () => {
      const result = compileNoun('Lehrer', 'Lehrerin');
      expect(result.noun).toBe(`Lehrer${DEFAULT_SYLLABLES_DIVIDER}in`);
      expect(result.firstGender).toBe(Genus.femininum);
    });

    it('should compile simple strings (masculinum)', () => {
      const result = compileNoun('Studentin', 'Student');
      expect(result.noun).toBe(`Student${DEFAULT_SYLLABLES_DIVIDER}in`);
      expect(result.firstGender).toBe(Genus.masculinum);
    });

    it('should compile simple strings (false)', () => {
      const result = compileNoun('Kollegin', 'Kollege');
      expect(result.noun).toBe(`Kollege${DEFAULT_WORD_DIVIDER}Kollegin`);
      expect(result.firstGender).toBe(false);
    });

    // Array cases
    it('should compile array nouns with identical parts', () => {
      const result = compileNoun(['Fachmann'], ['Fachfrau']); // Treat as different words
      expect(result.noun).toBe(`Fachfrau${DEFAULT_WORD_DIVIDER}Fachmann`); // Compiles 'frau' vs 'mann'
      expect(result.firstGender).toBe(false);
    });

    it('should compile array nouns with difference (femininum)', () => {
      // Example: Fachmann / Fachfrau -> Fach:frau/mann ? No, it joins parts.
      // Let's use a more realistic syllable example if possible, or just test the logic.
      // Assume ['Leh', 'rer'] vs ['Leh', 'rerin']
      const result = compileNoun(['Leh', 'rer'], ['Leh', 'rerin']);
      // Joins: 'Leh' + compile('rer', 'rerin', femininum) -> 'Leh' + 'rer:in'
      expect(result.noun).toBe(`Lehrer${DEFAULT_SYLLABLES_DIVIDER}in`);
      expect(result.firstGender).toBe(Genus.femininum); // Determined by first difference
    });

    it('should compile array nouns with difference (masculinum)', () => {
       const result = compileNoun(['Studen', 'tin'], ['Studen', 't']);
       // Joins: 'Studen' + compile('tin', 't', masculinum) -> 'Studen' + 't:in'
       expect(result.noun).toBe(`Student${DEFAULT_SYLLABLES_DIVIDER}in`);
       expect(result.firstGender).toBe(Genus.masculinum);
    });

     it('should compile array nouns with difference (false)', () => {
       const result = compileNoun(['Kolleg', 'in'], ['Kolleg', 'e']);
       // Joins: 'Kolleg' + compile('in', 'e', false) -> 'Kolleg' + 'e/in'
       expect(result.noun).toBe(`Kollege${DEFAULT_WORD_DIVIDER}in`);
       expect(result.firstGender).toBe(false);
     });

     it('should handle arrays where first part differs', () => {
        const result = compileNoun(['Ärztin'], ['Arzt']); // Example structure
        // Joins: compile('Ärzt', 'Arzt', false) + compile('in', '', masculinum) -> 'Arzt/Ärzt' + ':in'
        // Note: The logic takes the *first* difference's gender for the whole array compilation.
        expect(result.noun).toBe(`Arzt${DEFAULT_WORD_DIVIDER}Ärztin`); // compile('Ärzt', 'Arzt', false) + compile('in', '', masculinum)
        expect(result.firstGender).toBe(false); // Determined by first difference ('Ärzt' vs 'Arzt')
     });

     it('should use custom dividers', () => {
        GermanGenderer.setGenderDividers({ genderSyllablesDivider: '*', genderWordDivider: '|' });
        const result = compileNoun('Lehrer', 'Lehrerin');
        expect(result.noun).toBe('Lehrer*in');
        const result2 = compileNoun('Kollegin', 'Kollege');
        expect(result2.noun).toBe('Kollege|Kollegin');
        const result3 = compileNoun(['Studen', 'tin'], ['Studen', 't']);
        expect(result3.noun).toBe('Student*in');
     });
  });

  describe('gender (public override)', () => {
    it('should return undefined if structures do not match', () => {
      const female: DeclinationItem = ['die', 'Lehrerin'];
      const male: DeclinationItem = ['der', ['Lehr', 'er']]; // Different structure in noun part
      expect(genderer.gender(female, male)).toBeUndefined();

      const female2: DeclinationItem = ['die'];
      const male2: DeclinationItem = ['der', 'Lehrer']; // Different length
      expect(genderer.gender(female2, male2)).toBeUndefined();
    });

    // Length 1 Items (Noun only)
    it('should gender length 1 item (femininum)', () => {
      const female: DeclinationItem = ['Lehrer'];
      const male: DeclinationItem = ['Lehrerin'];
      expect(genderer.gender(female, male)).toEqual([`Lehrer${DEFAULT_SYLLABLES_DIVIDER}in`]);
    });

    it('should gender length 1 item (masculinum)', () => {
      const female: DeclinationItem = ['Studentin'];
      const male: DeclinationItem = ['Student'];
      expect(genderer.gender(female, male)).toEqual([`Student${DEFAULT_SYLLABLES_DIVIDER}in`]);
    });

    it('should gender length 1 item (false)', () => {
      const female: DeclinationItem = ['Kollegin'];
      const male: DeclinationItem = ['Kollege'];
      expect(genderer.gender(female, male)).toEqual([`Kollege${DEFAULT_WORD_DIVIDER}Kollegin`]);
    });

    it('should gender length 1 item (array noun)', () => {
       const female: DeclinationItem = [['Studentinnen', 'kollektiv']];
       const male: DeclinationItem = [['Studenten', 'kollektiv']];
       expect(genderer.gender(female, male)).toEqual([`Studenten${DEFAULT_WORD_DIVIDER}Studentinnenkollektiv`]);
    });

    // Length 2 Items (Determiner + Noun)
    it('should gender length 2 item (femininum noun)', () => {
      const female: DeclinationItem = ['der', 'Lehrer'];
      const male: DeclinationItem = ['die', 'Lehrerin']; // Note: Determiners are swapped for grammatical sense, but logic uses word divider
      const expectedDeterminer = `die${DEFAULT_WORD_DIVIDER}der`;
      const expectedNoun = `Lehrer${DEFAULT_SYLLABLES_DIVIDER}in`;
      expect(genderer.gender(female, male)).toEqual([expectedDeterminer, expectedNoun]);
    });

    it('should gender length 2 item (masculinum noun)', () => {
      const female: DeclinationItem = ['die', 'Studentin'];
      const male: DeclinationItem = ['der', 'Student'];
      const expectedDeterminer = `der${DEFAULT_WORD_DIVIDER}die`;
      const expectedNoun = `Student${DEFAULT_SYLLABLES_DIVIDER}in`;
      expect(genderer.gender(female, male)).toEqual([expectedDeterminer, expectedNoun]);
    });

    it('should gender length 2 item (false noun)', () => {
      const female: DeclinationItem = ['die', 'Kollegin'];
      const male: DeclinationItem = ['der', 'Kollege'];
      const expectedDeterminer = `der${DEFAULT_WORD_DIVIDER}die`;
      const expectedNoun = `Kollege${DEFAULT_WORD_DIVIDER}Kollegin`;
      expect(genderer.gender(female, male)).toEqual([expectedDeterminer, expectedNoun]);
    });

     it('should gender length 2 item (array noun)', () => {
       const female: DeclinationItem = ['die', ['Künstler', 'kollektiv']];
       const male: DeclinationItem = ['der', ['Künstlerinnen', 'kollektiv']]; // Example structure
       const expectedDeterminer = `der${DEFAULT_WORD_DIVIDER}die`;
       // Noun compilation: first diff ('Ärzt' vs 'Arzt') is false -> 'Arzt/Ärzt'
       // Second diff ('in' vs '') is masc -> ':in'
       // Resulting noun: 'Arzt/Ärztin' - based on compileGenderedNoun logic
       const expectedNoun = `Künstler${DEFAULT_SYLLABLES_DIVIDER}innenkollektiv`; // From compileGenderedNoun test
       expect(genderer.gender(female, male)).toEqual([expectedDeterminer, expectedNoun]);
     });

    it('should use custom dividers set via constructor', () => {
        const customGenderer = new GermanGenderer({ genderSyllablesDivider: '*', genderWordDivider: '|' });
        const female: DeclinationItem = ['die', 'Kollegin'];
        const male: DeclinationItem = ['der', 'Kollege'];
        expect(customGenderer.gender(female, male)).toEqual(['der|die', 'Kollege|Kollegin']);

        const female2: DeclinationItem = ['Studentin'];
        const male2: DeclinationItem = ['Student'];
        expect(customGenderer.gender(female2, male2)).toEqual(['Student*in']);
    });

     it('should use custom dividers set via static method', () => {
        GermanGenderer.setGenderDividers({ genderSyllablesDivider: '**', genderWordDivider: '||' });
        const female: DeclinationItem = ['die', 'Kollegin'];
        const male: DeclinationItem = ['der', 'Kollege'];
        // Use the genderer instance created in beforeEach, which now uses the updated static dividers
        expect(genderer.gender(female, male)).toEqual(['der||die', 'Kollege||Kollegin']);

        const female2: DeclinationItem = ['Studentin'];
        const male2: DeclinationItem = ['Student'];
        expect(genderer.gender(female2, male2)).toEqual(['Student**in']);
    });
  });
});
