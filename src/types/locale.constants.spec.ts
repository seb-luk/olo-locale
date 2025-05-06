import {
  Language,
  LocaleCode,
  Region,
  isLanguage,
  isRegion,
} from './locale.constants.ts';

describe('locale.constants', () => {
  describe('Language Enum', () => {
    it('should have correct values', () => {
      expect(Language.en).toBe('en');
      expect(Language.de).toBe('de');
    });
  });

  describe('isLanguage', () => {
    // Test valid Language values
    test.each(Object.values(Language))(
      'should return true for valid Language value: %s',
      (langValue) => {
        expect(isLanguage(langValue)).toBe(true);
      }
    );

    // Test invalid inputs
    test.each([
      ['en', true], // Exact match
      ['EN', false], // Case-sensitive
      ['de', true], // Exact match
      ['DE', false], // Case-sensitive
      ['fr', false], // Not in enum
      ['', false], // Empty string
      ['english', false], // Non-enum string
      [1, false], // Number
      [null, false], // Null
      [undefined, false], // Undefined
      [{}, false], // Object
      [[], false], // Array
      [true, false], // Boolean
    ])('should return %p for input: %p', (input, expected) => {
      expect(isLanguage(input)).toBe(expected);
    });
  });

  describe('Region Enum', () => {
    it('should have correct values', () => {
      expect(Region.de).toBe('DE');
      expect(Region.at).toBe('AT');
      expect(Region.ch).toBe('CH');
      expect(Region.gb).toBe('GB');
      expect(Region.us).toBe('US');
    });
  });

  describe('isRegion', () => {
    // Test valid Region values
    test.each(Object.values(Region))(
      'should return true for valid Region value: %s',
      (regionValue) => {
        expect(isRegion(regionValue)).toBe(true);
      }
    );

    // Test invalid inputs
    test.each([
      ['DE', true], // Exact match
      ['de', false], // Case-sensitive
      ['US', true], // Exact match
      ['us', false], // Case-sensitive
      ['FR', false], // Not in enum
      ['', false], // Empty string
      ['Germany', false], // Non-enum string
      [49, false], // Number
      [null, false], // Null
      [undefined, false], // Undefined
      [{ country: 'DE' }, false], // Object
      [[], false], // Array
      [false, false], // Boolean
    ])('should return %p for input: %p', (input, expected) => {
      expect(isRegion(input)).toBe(expected);
    });
  });

  describe('LocaleCode Enum', () => {
    it('should construct correct locale codes from Language and Region', () => {
      expect(LocaleCode.enGB).toBe('en-GB');
      expect(LocaleCode.enUS).toBe('en-US');
      expect(LocaleCode.deDE).toBe('de-DE');
      expect(LocaleCode.deAT).toBe('de-AT');
      expect(LocaleCode.deCH).toBe('de-CH');
    });

    it('should reflect changes in Language/Region enums (conceptual test)', () => {
      // This isn't a runtime test, but verifies the definition logic
      const expected_enGB = `${Language.en}-${Region.gb}`;
      const expected_deDE = `${Language.de}-${Region.de}`;
      expect(LocaleCode.enGB).toBe(expected_enGB);
      expect(LocaleCode.deDE).toBe(expected_deDE);
    });
  });
});
