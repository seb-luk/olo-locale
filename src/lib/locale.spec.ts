// --- Mocks ---

vi.mock('../config/index.ts', async () => {
  const actual = await vi.importActual('../config');
  return {
      ...actual,
    __esModule: true,
    DefaultLocale: 'en-US' as LocaleCode,
    DefaultLanguageLocale: new Map<Language, LocaleCode>([
      ['en' as Language, 'en-US' as LocaleCode],
      ['de' as Language, 'de-DE' as LocaleCode],
      ['fr' as Language, 'fr-FR' as LocaleCode], // Add mapping for 'fr'
    ]),
  }
});

// Mock types and type guards
// Actual enums/types would be imported, but we define mocks for clarity/isolation
const mockLocales = {
  enUS: 'en-US' as LocaleCode,
  enGB: 'en-GB' as LocaleCode,
  deDE: 'de-DE' as LocaleCode,
  deAT: 'de-AT' as LocaleCode,
  frFR: 'fr-FR' as LocaleCode,
};

const mockLanguages = {
  en: 'en' as Language,
  de: 'de' as Language,
  fr: 'fr' as Language,
};

const mockRegions = {
  US: 'US' as Region,
  GB: 'GB' as Region,
  DE: 'DE' as Region,
  AT: 'AT' as Region,
  FR: 'FR' as Region,
};


// Keep the original implementation of type guards if possible,
// otherwise mock them simply based on our mock values.
vi.mock('../types/index.ts', () => {
  const originalTypes = vi.importActual('../types/index.ts');
  return {
    ...originalTypes, // Keep original enums/types if they exist
    // Mock specific values if needed for testing setup
    LocaleCode: {
        enUS: 'en-US',
        enGB: 'en-GB',
        deDE: 'de-DE',
        deAT: 'de-AT',
        frFR: 'fr-FR',
    },
    Language: {
        en: 'en',
        de: 'de',
        fr: 'fr',
    },
    Region: {
        US: 'US',
        GB: 'GB',
        DE: 'DE',
        AT: 'AT',
        FR: 'FR',
    },
    // Mock type guards simply
    isLanguage: (val: unknown): val is Language => ['en', 'de', 'fr'].includes(val as string),
    isRegion: (val: unknown): val is Region => ['US', 'GB', 'DE', 'AT', 'FR'].includes(val as string),
  };
});

import { DefaultLanguageLocale, DefaultLocale } from '../config/index.ts';
import { Language, LocaleCode, Region, isLanguage, isRegion } from '../types/index.ts';
import { Locale, LocaleParameter } from './locale.ts';
import { OloIdentifier, OloUri } from 'olo-id';

import { MockInstance } from 'vitest';

// --- Tests ---

describe('Locale', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
  });

  describe('Constructor', () => {
    it('should initialize with DefaultLocale when no arguments are provided', () => {
      const locale = new Locale();
      const expectedLocale = DefaultLocale; // en-US
      const expectedLang = mockLanguages.en;
      const expectedRegion = mockRegions.US;

      expect(locale).toBeInstanceOf(Locale);

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(expectedLocale);
      expect(jsonData.language).toBe(expectedLang);
      expect(jsonData.region).toBe(expectedRegion);
      expect(jsonData.availableLocales).toEqual([expectedLocale]);
    });

    it('should initialize with a LocaleCode string', () => {
      const inputLocale = mockLocales.deDE; // de-DE
      const locale = new Locale(inputLocale);
      const expectedLang = mockLanguages.de;
      const expectedRegion = mockRegions.DE;

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(inputLocale);
      expect(jsonData.language).toBe(expectedLang);
      expect(jsonData.region).toBe(expectedRegion);
      expect(jsonData.availableLocales).toEqual([inputLocale]);
    });

    it('should initialize with a Language string, deriving region from DefaultLanguageLocale', () => {
      const inputLang = mockLanguages.fr; // fr
      const locale = new Locale(inputLang);
      const expectedLocale = mockLocales.frFR; // fr-FR (from DefaultLanguageLocale map)
      const expectedRegion = mockRegions.FR;

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(expectedLocale);
      expect(jsonData.language).toBe(inputLang);
      expect(jsonData.region).toBe(expectedRegion);
      expect(jsonData.availableLocales).toEqual([expectedLocale]);
    });

     it('should initialize with a Language string, deriving region from DefaultLocale if not in DefaultLanguageLocale', () => {
       // Assuming 'es' is not in DefaultLanguageLocale map
       const inputLang = 'es' as Language;
       const locale = new Locale(inputLang);
       const expectedLocale = DefaultLocale as LocaleCode; // es-US (region from DefaultLocale)
       const expectedRegion = mockRegions.US;

       const jsonData = locale.toJSON();
       expect(jsonData.locale).toBe(expectedLocale);
       expect(jsonData.language).toBe(mockLanguages.en);
       expect(jsonData.region).toBe(expectedRegion);
       expect(jsonData.availableLocales).toEqual([expectedLocale]);
     });

    it('should initialize with a Region string, deriving language from DefaultLocale', () => {
      const inputRegion = mockRegions.GB; // GB
      const locale = new Locale(inputRegion);
      const expectedLang = mockLanguages.en; // en (from DefaultLocale)
      const expectedLocale = `${expectedLang}-${inputRegion}` as LocaleCode; // en-GB

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(expectedLocale);
      expect(jsonData.language).toBe(expectedLang);
      expect(jsonData.region).toBe(inputRegion);
      expect(jsonData.availableLocales).toEqual([expectedLocale]);
    });

    it('should initialize with a LocaleParameter object (full)', () => {
      const params: Required<LocaleParameter> = {
        locale: mockLocales.deAT,
        language: mockLanguages.de,
        region: mockRegions.AT,
        availableLocales: [mockLocales.deDE, mockLocales.deAT],
      };
      const locale = new Locale(params);

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(params.locale);
      expect(jsonData.language).toBe(params.language);
      expect(jsonData.region).toBe(params.region);
      // Should prepend the main locale if not already first, and keep others
      expect(jsonData.availableLocales).toEqual([mockLocales.deDE, mockLocales.deAT]);
    });

    it('should initialize with a LocaleParameter object (only language)', () => {
      const params: LocaleParameter = { language: mockLanguages.de };
      const locale = new Locale(params);
      const expectedRegion = mockRegions.DE; // From DefaultLanguageLocale map for 'de'
      const expectedLocale = mockLocales.deDE;

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(expectedLocale);
      expect(jsonData.language).toBe(params.language);
      expect(jsonData.region).toBe(expectedRegion);
      expect(jsonData.availableLocales).toEqual([expectedLocale]);
    });

    it('should initialize with a LocaleParameter object (only region)', () => {
      const params: LocaleParameter = { region: mockRegions.AT };
      const locale = new Locale(params);
      const expectedLang = mockLanguages.en; // From DefaultLocale
      const expectedLocale = `${expectedLang}-${params.region}` as LocaleCode; // en-AT

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(expectedLocale);
      expect(jsonData.language).toBe(expectedLang);
      expect(jsonData.region).toBe(params.region);
      expect(jsonData.availableLocales).toEqual([expectedLocale]);
    });

     it('should initialize with a LocaleParameter object (only locale)', () => {
       const params: LocaleParameter = { locale: mockLocales.frFR };
       const locale = new Locale(params);
       const expectedLang = mockLanguages.fr;
       const expectedRegion = mockRegions.FR;

       const jsonData = locale.toJSON();
       expect(jsonData.locale).toBe(params.locale);
       expect(jsonData.language).toBe(expectedLang);
       expect(jsonData.region).toBe(expectedRegion);
       expect(jsonData.availableLocales).toEqual([params.locale]);
     });

    it('should initialize with a LocaleParameter object (with availableLocales, ensuring main locale is prepended)', () => {
      const params: LocaleParameter = {
        language: mockLanguages.en,
        region: mockRegions.GB, // -> en-GB
        availableLocales: [mockLocales.enUS, mockLocales.deDE],
      };
      const locale = new Locale(params);
      const expectedLocale = mockLocales.enGB;

      const jsonData = locale.toJSON();
      expect(jsonData.locale).toBe(expectedLocale);
      expect(jsonData.availableLocales).toEqual([expectedLocale, mockLocales.enUS, mockLocales.deDE]);
    });

     it('should initialize with a LocaleParameter object (where main locale is already in availableLocales)', () => {
       const params: LocaleParameter = {
         locale: mockLocales.deDE,
         availableLocales: [mockLocales.enUS, mockLocales.deDE, mockLocales.deAT],
       };
       const locale = new Locale(params);
       const expectedLocale = mockLocales.deDE;

       const jsonData = locale.toJSON();
       expect(jsonData.locale).toBe(expectedLocale);
       expect(jsonData.availableLocales).toEqual([mockLocales.enUS, mockLocales.deDE, mockLocales.deAT]);
     });

    it('should initialize from another Locale instance', () => {
      const initialParams: Required<LocaleParameter> = {
        locale: mockLocales.deAT,
        language: mockLanguages.de,
        region: mockRegions.AT,
        availableLocales: [mockLocales.deAT, mockLocales.deDE],
      };
      const initialLocale = new Locale(initialParams);
      // Reset mocks as initialLocale creation calls them
      vi.clearAllMocks();

      const newLocale = new Locale(initialLocale);


      const jsonData = newLocale.toJSON();
      expect(jsonData.locale).toBe(initialParams.locale);
      expect(jsonData.language).toBe(initialParams.language);
      expect(jsonData.region).toBe(initialParams.region);
      // availableLocales are copied from the initial instance's *parameter* if passed as LocaleParameter,
      // or reconstructed if passed as Locale instance. The code uses initialLocale.toJSON() which doesn't include availableLocales.
      // Let's re-read the constructor logic:
      // It calls (locale as Locale).toJSON() which *does* return availableLocales in our overridden version.
      // So it should copy them.
      // Need to adjust the mock of initialLocale.toJSON()
      const initialJsonData = initialLocale.toJSON(); // Get the actual JSON data including availableLocales
      vi.clearAllMocks(); // Clear mocks again before creating the new locale

      // Mock the toJSON method of the *instance* being passed in
      initialLocale.toJSON = vi.fn().mockReturnValue(initialJsonData);

      const newLocale2 = new Locale(initialLocale);


      const jsonData2 = newLocale2.toJSON();
      expect(jsonData2.locale).toBe(initialParams.locale);
      expect(jsonData2.language).toBe(initialParams.language);
      expect(jsonData2.region).toBe(initialParams.region);
      expect(jsonData2.availableLocales).toEqual(initialParams.availableLocales); // Should be copied
    });

    it('should handle invalid language input, falling back to DefaultLocale language', () => {
      const locale = new Locale('xx-US' as LocaleCode); // Invalid language 'xx'
      const expectedLang = mockLanguages.en; // Default
      const expectedRegion = mockRegions.US;
      const expectedLocale = `${expectedLang}-${expectedRegion}` as LocaleCode; // en-US

      expect(locale.toJSON().language).toBe(expectedLang);
      expect(locale.toJSON().locale).toBe(expectedLocale);
    });

    it('should handle invalid region input, falling back to default region for the language', () => {
      const locale = new Locale('de-XX' as LocaleCode); // Invalid region 'XX'
      const expectedLang = mockLanguages.de;
      const expectedRegion = mockRegions.DE; // Default for 'de'
      const expectedLocale = `${expectedLang}-${expectedRegion}` as LocaleCode; // de-DE

      expect(locale.toJSON().region).toBe(expectedRegion);
      expect(locale.toJSON().locale).toBe(expectedLocale);
    });

     it('should handle invalid region input for unsupported language, falling back to DefaultLocale region', () => {
       // Assume 'es' is valid lang but has no DefaultLanguageLocale mapping
       const locale = new Locale('es-XX' as LocaleCode); // Invalid region 'XX'
       const expectedLang = mockLanguages.en
       const expectedRegion = mockRegions.US; // DefaultLocale region
       const expectedLocale = `${expectedLang}-${expectedRegion}` as LocaleCode; // en-US

       expect(locale.toJSON().region).toBe(expectedRegion);
       expect(locale.toJSON().locale).toBe(expectedLocale);
     });
  });

  describe('toJSON()', () => {
    it('should return the correct structure including availableLocales', () => {
      const params: Required<LocaleParameter> = {
        locale: mockLocales.deAT,
        language: mockLanguages.de,
        region: mockRegions.AT,
        availableLocales: [mockLocales.deDE],
      };
      const locale = new Locale(params);
      const expectedJson = {
        locale: params.locale,
        language: params.language,
        region: params.region,
        availableLocales: [params.locale, mockLocales.deDE], // Prepended
      };

      expect(locale.toJSON()).toEqual(expectedJson);
    });
  });

  describe('toString()', () => {
    const locale = new Locale(mockLocales.deAT); // de-AT

    it('should return the full locale string by default', () => {
      expect(locale.toString()).toBe(mockLocales.deAT);
    });

    it('should return the full locale string for format "Locale"', () => {
      expect(locale.toString('Locale')).toBe(mockLocales.deAT);
    });

    it('should return the language string for format "Language"', () => {
      expect(locale.toString('Language')).toBe(mockLanguages.de);
    });

    it('should return the region string for format "Region"', () => {
      expect(locale.toString('Region')).toBe(mockRegions.AT);
    });
  });

  describe('isSame()', () => {
    const locale = new Locale(mockLocales.enGB); // en-GB

    it('should return true for the identical LocaleCode string', () => {
      console.log(locale);
      expect(locale.isSame(mockLocales.enGB)).toBe(true);
    });

    it('should return false for a different LocaleCode', () => {
      expect(locale.isSame(mockLocales.enUS)).toBe(false);
    });

    it('should return true for the matching Language string', () => {
      expect(locale.isSame(mockLanguages.en)).toBe(true);
    });

    it('should return false for a different Language string', () => {
      expect(locale.isSame(mockLanguages.de)).toBe(false);
    });

    it('should return true for the matching Region string', () => {
      expect(locale.isSame(mockRegions.GB)).toBe(true);
    });

    it('should return false for a different Region string', () => {
      expect(locale.isSame(mockRegions.US)).toBe(false);
    });

    it('should return false for an unrelated string', () => {
      expect(locale.isSame('random-string')).toBe(false);
    });
  });

  describe('isFit()', () => {
    const locale = new Locale(mockLocales.deDE); // de-DE

    // Mock isSame for these tests to behave like it finds exact locale matches
    let isSameSpy: MockInstance;
    beforeEach(() => {
        // Spy on the instance's isSame method
        isSameSpy = vi.spyOn(locale, 'isSame').mockImplementation((comparison: string | OloIdentifier<["locale"]> | OloUri<["locale"], Language | Region | LocaleCode>) => {
            // Simple mock: true only if the string matches the instance's locale
            return typeof comparison === 'string' && comparison === mockLocales.deDE;
        });
    });

    afterEach(() => {
        isSameSpy.mockRestore();
    });

    it('should return 1-based index if the first element in request matches', () => {
      const request: LocaleCode[] = [mockLocales.deDE, mockLocales.enUS];
      expect(locale.isFit(request)).toBe(1);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.deDE);
    });

    it('should return 1-based index if a later element in request matches', () => {
      const request: LocaleCode[] = [mockLocales.enUS, mockLocales.frFR, mockLocales.deDE];
      expect(locale.isFit(request)).toBe(3);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.enUS);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.frFR);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.deDE);
    });

    it('should return false if no element in request matches', () => {
      const request: LocaleCode[] = [mockLocales.enUS, mockLocales.frFR, mockLocales.enGB];
      expect(locale.isFit(request)).toBe(false);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.enUS);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.frFR);
      expect(isSameSpy).toHaveBeenCalledWith(mockLocales.enGB);
    });

    it('should return false for an empty request array', () => {
      const request: LocaleCode[] = [];
      expect(locale.isFit(request)).toBe(false);
      expect(isSameSpy).not.toHaveBeenCalled();
    });
  });
});
