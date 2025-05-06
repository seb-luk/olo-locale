import { Language, LocaleCode } from '../types/index.ts';

import { expandLanguageToLocaleMap } from './language-elastic.config.ts';

describe('expandLanguageToLocaleMap', () => {
  it('should correctly map language content to locale codes for simple string values', () => {
    const languageMap: { [key in Language]: string } = {
      [Language.en]: 'English Content',
      [Language.de]: 'German Content',
    };

    const expectedResult: { [key in LocaleCode]: string } = {
      [LocaleCode.enGB]: 'English Content',
      [LocaleCode.enUS]: 'English Content',
      [LocaleCode.deAT]: 'German Content',
      [LocaleCode.deCH]: 'German Content',
      [LocaleCode.deDE]: 'German Content',
    };

    const result = expandLanguageToLocaleMap(languageMap);

    expect(result).toEqual(expectedResult);
    expect(Object.keys(result)).toHaveLength(5); // Ensure all expected locales are present
    expect(result[LocaleCode.enGB]).toBe('English Content');
    expect(result[LocaleCode.enUS]).toBe('English Content');
    expect(result[LocaleCode.deAT]).toBe('German Content');
    expect(result[LocaleCode.deCH]).toBe('German Content');
    expect(result[LocaleCode.deDE]).toBe('German Content');
  });

  it('should correctly map language content to locale codes for complex object values', () => {
    interface TestContent {
      id: number;
      value: string;
    }

    const languageMap: { [key in Language]: TestContent } = {
      [Language.en]: { id: 1, value: 'English' },
      [Language.de]: { id: 2, value: 'German' },
    };

    const expectedResult: { [key in LocaleCode]: TestContent } = {
      [LocaleCode.enGB]: { id: 1, value: 'English' },
      [LocaleCode.enUS]: { id: 1, value: 'English' },
      [LocaleCode.deAT]: { id: 2, value: 'German' },
      [LocaleCode.deCH]: { id: 2, value: 'German' },
      [LocaleCode.deDE]: { id: 2, value: 'German' },
    };

    const result = expandLanguageToLocaleMap(languageMap);

    expect(result).toEqual(expectedResult);
    // Check referential equality for the mapped objects (they should be the same object reference)
    expect(result[LocaleCode.enGB]).toBe(languageMap[Language.en]);
    expect(result[LocaleCode.enUS]).toBe(languageMap[Language.en]);
    expect(result[LocaleCode.deAT]).toBe(languageMap[Language.de]);
    expect(result[LocaleCode.deCH]).toBe(languageMap[Language.de]);
    expect(result[LocaleCode.deDE]).toBe(languageMap[Language.de]);
  });

  it('should handle different types of content values (e.g., numbers)', () => {
    const languageMap: { [key in Language]: number } = {
      [Language.en]: 100,
      [Language.de]: 200,
    };

    const expectedResult: { [key in LocaleCode]: number } = {
      [LocaleCode.enGB]: 100,
      [LocaleCode.enUS]: 100,
      [LocaleCode.deAT]: 200,
      [LocaleCode.deCH]: 200,
      [LocaleCode.deDE]: 200,
    };

    const result = expandLanguageToLocaleMap(languageMap);

    expect(result).toEqual(expectedResult);
  });
});
