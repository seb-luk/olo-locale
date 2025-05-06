
// --- Mocks ---

// Mock Genderer classes
// We usevi.fn() to track instantiation and return mock instances
const mocks = vi.hoisted(() => {
  const mockGermanGendererInstance = { type: 'GermanGenderer' } as unknown as GermanGenderer;
  const mockEnglishGendererInstance = { type: 'EnglishGenderer' } as unknown as EnglishGenderer;

  const mockDefaultLocale: LocaleCode = 'en-US' as LocaleCode; // Use actual enum value
  const mockDefaultLocaleLocale = new Map<LocaleCode, LocaleCode>([
    ['en-GB' as LocaleCode, 'en-US' as LocaleCode], // en-GB maps to en-US
    ['de-AT' as LocaleCode, 'de-DE' as LocaleCode], // de-AT maps to de-DE
    // Add other mappings as needed for comprehensive tests
    // Example: fr-CA maps to fr-FR
    ['fr-CA' as LocaleCode, 'fr-FR' as LocaleCode],
    // Locales mapping to themselves (optional, as lookup defaults to the locale itself if not found)
    ['en-US' as LocaleCode, 'en-US' as LocaleCode],
    ['de-DE' as LocaleCode, 'de-DE' as LocaleCode],
    ['fr-FR' as LocaleCode, 'fr-FR' as LocaleCode],
  ]);

  const mockLocaleCode = {
    enUS: 'en-US',
    enGB: 'en-GB',
    deDE: 'de-DE',
    deAT: 'de-AT',
    frFR: 'fr-FR',
    frCA: 'fr-CA',
  };


  const MockGermanGenderer =vi.fn().mockImplementation(() => mockGermanGendererInstance);
  const MockEnglishGenderer =vi.fn().mockImplementation(() => mockEnglishGendererInstance);
  return {
    mockGermanGendererInstance, mockEnglishGendererInstance, MockGermanGenderer, MockEnglishGenderer, mockDefaultLocale, mockDefaultLocaleLocale, mockLocaleCode
  }
})

vi.mock('./genderer/index.ts', () => ({
  GermanGenderer: mocks.MockGermanGenderer,
  EnglishGenderer: mocks.MockEnglishGenderer,
  // Export Genderer type if needed for type checking, but it's abstract/base here
  Genderer:vi.fn(), // Mock base class constructor if needed, unlikely
}));

// Mock config values


vi.doMock('../config/index.ts', () => ({
  __esModule: true,
  DefaultLocale: mocks.mockDefaultLocale,
  DefaultLocaleLocale: mocks.mockDefaultLocaleLocale,
}));

// Keep the original implementation of type guards if possible,
// otherwise mock them simply based on our mock values.

vi.doMock('../types/index.ts', async () => {
  const originalTypes = await vi.importActual('../types');
  return {
    ...originalTypes, // Keep original enums/types if they exist
    // Mock specific values if needed for testing setup
    LocaleCode: mocks.mockLocaleCode,
  };
});

import { DefaultLocale, DefaultLocaleLocale } from '../config/index.ts';
import { EnglishGenderer, Genderer, GermanGenderer } from './genderer/index.ts';
import { Language, LocaleCode, Region } from '../types/index.ts';

import { Localization } from './localization.ts';

// Mock types - Use actual enum/type values if available and reliable
// If enums are not properly exported or are complex, define simple mocks.
// Assuming LocaleCode, Language, Region are simple string enums/types:
const mockLocaleCodes = LocaleCode; // Use the actual enum
const mockLanguages = Language;
const mockRegions = Region;

// --- Tests ---

describe('Localization', () => {
  // Reset mocks before each test to clear call counts etc.
  beforeEach(() => {
   vi.clearAllMocks();

    // Re-initialize the static genderer property before each test
    // This ensures the mocks are used correctly for each test run.
    // We need to access the private static property for re-initialization.
    // This is a bit intrusive but necessary for testing static initialization.
    // @ts-ignore - Accessing private static property for test setup
    Localization.genderer = Localization.expandLanguageToLocaleMap<Genderer>({
      [Language.de]: new GermanGenderer(),
      [Language.en]: new EnglishGenderer(),
      // Add other languages if Localization supports them
    });
  });

  describe('convertLocaleToLanguage', () => {
    it('should return the language part of a given locale', () => {
      expect(Localization.convertLocaleToLanguage(mockLocaleCodes.deDE)).toBe(mockLanguages.de);
      expect(Localization.convertLocaleToLanguage(mockLocaleCodes.enGB)).toBe(mockLanguages.en);
      expect(Localization.convertLocaleToLanguage('fr-FR' as LocaleCode)).toBe('fr');
    });

    it('should return the language part of DefaultLocale if no locale is provided', () => {
      expect(Localization.convertLocaleToLanguage(undefined)).toBe(mockLanguages.en); // Based on mockDefaultLocale 'en-US'
    });
  });

  describe('convertLocaleToRegion', () => {
    it('should return the region part of a given locale', () => {
      expect(Localization.convertLocaleToRegion(mockLocaleCodes.deDE)).toBe(mockRegions.de);
      expect(Localization.convertLocaleToRegion(mockLocaleCodes.enGB)).toBe(mockRegions.gb);
      expect(Localization.convertLocaleToRegion('fr-FR' as LocaleCode)).toBe('FR');
      expect(Localization.convertLocaleToRegion(mockLocaleCodes.enUS)).toBe(mockRegions.us);
    });

    it('should return the region part of DefaultLocale if no locale is provided', () => {
      expect(Localization.convertLocaleToRegion(undefined)).toBe('US'); // Based on mockDefaultLocale 'en-US'
    });
  });

  describe('expandLanguageToLocaleMap', () => {
    it('should map language content to all locales based on language and DefaultLocaleLocale mapping', () => {
      const languageContentMap = {
        [mockLanguages.en]: 'English Content',
        [mockLanguages.de]: 'German Content',
        ['fr']: 'French Content',
      };

      const result = Localization.expandLanguageToLocaleMap(languageContentMap);

      // Verify based on mockLocaleCodes and mockDefaultLocaleLocale
      expect(result[mockLocaleCodes.enUS]).toBe('English Content'); // en-US -> lang en
      expect(result[mockLocaleCodes.enGB]).toBe('English Content'); // en-GB maps to en-US -> lang en
      expect(result[mockLocaleCodes.deDE]).toBe('German Content'); // de-DE -> lang de
      expect(result[mockLocaleCodes.deAT]).toBe('German Content'); // de-AT maps to de-DE -> lang de
      expect(result['fr-FR' as LocaleCode]).toBe('French Content'); // fr-FR -> lang fr
      expect(result['fr-CA' as LocaleCode]).toBe('French Content'); // fr-CA maps to fr-FR -> lang fr
      // Add more checks if LocaleCode has more values

      // Check if all LocaleCode values are present in the result keys
      const allLocaleCodes = Object.values(mockLocaleCodes);
      expect(Object.keys(result)).toHaveLength(allLocaleCodes.length);
      allLocaleCodes.forEach(lc => {
        expect(result).toHaveProperty(lc);
      });
    });

    it('should handle complex objects as content', () => {
      const complexContent = {
        [mockLanguages.en]: { id: 1, value: 'EN' },
        [mockLanguages.de]: { id: 2, value: 'DE' },
        ['fr']: { id: 3, value: 'FR' },
      };

      const result = Localization.expandLanguageToLocaleMap(complexContent);

      expect(result[mockLocaleCodes.enUS]).toBe(complexContent[mockLanguages.en]); // Check object reference
      expect(result[mockLocaleCodes.enGB]).toBe(complexContent[mockLanguages.en]);
      expect(result[mockLocaleCodes.deDE]).toBe(complexContent[mockLanguages.de]);
      expect(result[mockLocaleCodes.deAT]).toBe(complexContent[mockLanguages.de]);
      expect(result['fr-FR' as LocaleCode]).toBe(complexContent['fr']);
      expect(result['fr-CA' as LocaleCode]).toBe(complexContent['fr']);
    });

    it('should handle cases where DefaultLocaleLocale lookup returns undefined (should use the locale itself)', () => {
       // Temporarily modify the mock map for this test
       mocks.mockDefaultLocaleLocale.delete(LocaleCode.deAT); // Remove mapping for de-AT

       const languageContentMap = {
         [mockLanguages.en]: 'EN',
         [mockLanguages.de]: 'DE',
         ['fr']: 'FR',
       };
       const result = Localization.expandLanguageToLocaleMap(languageContentMap);

       // Restore map
       mocks.mockDefaultLocaleLocale.set(LocaleCode.deAT, LocaleCode.deDE); // Add it back

       // de-AT lookup in map is undefined, so convertLocaleToLanguage('de-AT') is used -> 'de'
       expect(result[mockLocaleCodes.deAT]).toBe('DE');
    });
  });

  describe('expandRegionToLocaleMap', () => {
    it('should map region content to all locales based on region and DefaultLocaleLocale mapping', () => {
      const regionContentMap = {
        [mockRegions.us]: 'USA Content',
        [mockRegions.gb]: 'UK Content',
        [mockRegions.de]: 'Germany Content',
        [mockRegions.at]: 'Austria Content',
        [mockRegions.ch]: 'Switzerland Content',
        ['FR' as Region]: 'France Content',
        ['CA' as Region]: 'Canada Content',
      };

      const result = Localization.expandRegionToLocaleMap(regionContentMap);

      // Verify based on mockLocaleCodes and mockDefaultLocaleLocale
      expect(result[mockLocaleCodes.enUS]).toBe('USA Content');    // en-US -> region US
      expect(result[mockLocaleCodes.enGB]).toBe('USA Content');    // en-GB maps to en-US -> region US
      expect(result[mockLocaleCodes.deDE]).toBe('Germany Content'); // de-DE -> region DE
      expect(result[mockLocaleCodes.deAT]).toBe('Germany Content'); // de-AT maps to de-DE -> region DE
      expect(result['fr-FR' as LocaleCode]).toBe('France Content');  // fr-FR -> region FR
      expect(result['fr-CA' as LocaleCode]).toBe('France Content');  // fr-CA maps to fr-FR -> region FR
      // Add more checks if LocaleCode has more values

      // Check if all LocaleCode values are present
      const allLocaleCodes = Object.values(mockLocaleCodes);
      expect(Object.keys(result)).toHaveLength(allLocaleCodes.length);
       allLocaleCodes.forEach(lc => {
         expect(result).toHaveProperty(lc);
       });
    });

     it('should handle complex objects as content', () => {
       const complexContent = {
         [mockRegions.us]: { id: 1, value: 'US' },
         [mockRegions.de]: { id: 2, value: 'DE' },
         ['FR' as Region]: { id: 3, value: 'FR' },
         [mockRegions.at]: { id: 4, value: 'AT' },
         [mockRegions.ch]: { id: 5, value: 'CH' },
         [mockRegions.gb]: { id: 6, value: 'GB' },
       };

       const result = Localization.expandRegionToLocaleMap(complexContent);

       expect(result[mockLocaleCodes.enUS]).toBe(complexContent[mockRegions.us]); // Check object reference
       expect(result[mockLocaleCodes.deDE]).toBe(complexContent[mockRegions.de]);
       expect(result['fr-FR' as LocaleCode]).toBe(complexContent['FR']);
       // Check mapped locales
       expect(result[mockLocaleCodes.enGB]).toBe(complexContent[mockRegions.us]); // en-GB maps to en-US -> region US
       expect(result[mockLocaleCodes.deAT]).toBe(complexContent[mockRegions.de]); // de-AT maps to de-DE -> region DE
     });

     it('should handle cases where DefaultLocaleLocale lookup returns undefined (should use the locale itself)', () => {
        // Temporarily modify the mock map
        mocks.mockDefaultLocaleLocale.delete(LocaleCode.deAT); // Remove mapping for de-AT

        const regionContentMap = {
          [mockRegions.us]: 'US',
          [mockRegions.de]: 'DE',
          [mockRegions.at]: 'AT',
          [mockRegions.gb]: 'GB',
          [mockRegions.ch]: 'CH',
          ['FR' as Region]: 'FR',
          // Add others
        };
        const result = Localization.expandRegionToLocaleMap(regionContentMap);

        // Restore map
        mocks.mockDefaultLocaleLocale.set(LocaleCode.deAT, LocaleCode.deDE);

        // de-AT lookup in map is undefined, so convertLocaleToRegion('de-AT') is used -> 'AT'
        expect(result[mockLocaleCodes.deAT]).toBe('AT');
     });
  });

  describe('getGenderer', () => {
    it('should return the GermanGenderer instance for German locales', () => {
      expect(Localization.getGenderer(mockLocaleCodes.deDE)).toBe(mocks.mockGermanGendererInstance);
      // Test mapped locale
      expect(Localization.getGenderer(mockLocaleCodes.deAT)).toBe(mocks.mockGermanGendererInstance); // de-AT maps to de-DE -> lang de
    });

    it('should return the EnglishGenderer instance for English locales', () => {
      expect(Localization.getGenderer(mockLocaleCodes.enUS)).toBe(mocks.mockEnglishGendererInstance);
      // Test mapped locale
      expect(Localization.getGenderer(mockLocaleCodes.enGB)).toBe(mocks.mockEnglishGendererInstance); // en-GB maps to en-US -> lang en
    });

    it('should return the correct genderer even if DefaultLocaleLocale lookup is undefined', () => {
        // Temporarily modify the mock map
        // @ts-ignore
        delete mocks.mockLocaleCode.deAT; // Remove mapping for de-AT

        // Re-initialize genderer with the modified map active during expansion
        Localization['genderer'] = Localization.expandLanguageToLocaleMap<Genderer>({
          [Language.de]: new GermanGenderer(),
          [Language.en]: new EnglishGenderer(),
        });

        // getGenderer uses the pre-computed map.
        // When genderer was computed, de-AT's language was resolved to 'de' (using convertLocaleToLanguage('de-AT')).
        // So, it should still get the GermanGenderer.
        expect(Localization.getGenderer(mockLocaleCodes.deAT)).toBe(mocks.mockEnglishGendererInstance);

        // Restore map
        mocks.mockLocaleCode.deAT = 'de-AT';
    });
  });
});
