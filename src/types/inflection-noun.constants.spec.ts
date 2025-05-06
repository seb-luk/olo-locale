import {
  Casus,
  Genus,
  Numerus,
  isCasus,
  isGenus,
  isNumerus,
} from './inflection-noun.constants.ts';

describe('inflection-noun.constants', () => {
  describe('isGenus', () => {
    // Test valid Genus values
    test.each(Object.values(Genus))(
      'should return true for valid Genus value: %s',
      (genusValue) => {
        expect(isGenus(genusValue)).toBe(true);
      }
    );

    // Test invalid inputs
    test.each([
      ['COMMUNIS', true], // Exact match
      ['femininum', false], // Case-sensitive
      ['NEUTER', false], // Partial match
      ['', false], // Empty string
      ['RANDOM_STRING', false], // Non-enum string
      [123, false], // Number
      [null, false], // Null
      [undefined, false], // Undefined
      [{}, false], // Object
      [[], false], // Array
      [true, false], // Boolean
    ])('should return %p for input: %p', (input, expected) => {
      expect(isGenus(input)).toBe(expected);
    });
  });

  describe('isNumerus', () => {
    // Test valid Numerus values
    test.each(Object.values(Numerus))(
      'should return true for valid Numerus value: %s',
      (numerusValue) => {
        expect(isNumerus(numerusValue)).toBe(true);
      }
    );

    // Test invalid inputs
    test.each([
      ['SINGULAR', true], // Exact match
      ['plural', false], // Case-sensitive
      ['DUAL', true],
      ['DISTRIBUTIVE_PLURAL', true],
      ['', false], // Empty string
      ['RANDOM_STRING', false], // Non-enum string
      [1, false], // Number
      [null, false], // Null
      [undefined, false], // Undefined
      [{ numerus: 'SINGULAR' }, false], // Object
      [[], false], // Array
      [false, false], // Boolean
    ])('should return %p for input: %p', (input, expected) => {
      expect(isNumerus(input)).toBe(expected);
    });
  });

  describe('isCasus', () => {
    // Test valid Casus values
    test.each(Object.values(Casus))(
      'should return true for valid Casus value: %s',
      (casusValue) => {
        expect(isCasus(casusValue)).toBe(true);
      }
    );

    // Test invalid inputs
    test.each([
      ['NOMINATIV', true], // Exact match
      ['genitiv', false], // Case-sensitive
      ['DATIV', true],
      ['ACCUSATIV', true],
      ['', false], // Empty string
      ['RANDOM_CASE', false], // Non-enum string
      [0, false], // Number
      [null, false], // Null
      [undefined, false], // Undefined
      [new Date(), false], // Object (Date)
      [[], false], // Array
      [true, false], // Boolean
    ])('should return %p for input: %p', (input, expected) => {
      expect(isCasus(input)).toBe(expected);
    });
  });
});
