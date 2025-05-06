import { ExtendedLocale, LocaleCode } from '../types/index.ts';

import { DefaultLocale } from '../config/index.ts';
import { LocaleRequest } from './locale-request.ts';

// --- Mocks ---

// Mock concrete LocaleCode values for testing
const mockLocaleCodes = {
  enUS: 'en-US' as LocaleCode,
  enGB: 'en-GB' as LocaleCode,
  deDE: 'de-DE' as LocaleCode,
  frFR: 'fr-FR' as LocaleCode,
  esES: 'es-ES' as LocaleCode,
};

const lokaleList = [...Object.values(mockLocaleCodes)] as const;
type MockLocaleCode = typeof lokaleList[number];

// Mock the DefaultLocale constant
vi.mock('../config/index', () => ({
  // Keep other exports if needed, or mock them as well
  __esModule: true, // Use if config uses ES modules
  DefaultLocale: 'en-US' as LocaleCode, // Set a specific default for tests
  // Mock DefaultLocaleLocale Map
  DefaultLocaleLocale: new Map<LocaleCode, LocaleCode>([
    ['en-GB' as LocaleCode, 'en-US' as LocaleCode], // Example: en-GB maps to en-US as a default/fallback
    ['de-DE' as LocaleCode, 'de-DE' as LocaleCode], // Example: de-DE maps to itself
    // fr-FR has no explicit mapping in this mock
  ]),
}));

// Type helper for clarity in tests
type TestLocale = ExtendedLocale<LocaleCode>;

// --- Tests ---

describe('LocaleRequest', () => {
  // Ensure mocks are reset if necessary, although jest.mock usually handles this scope
  beforeEach(() => {
    // Potentially reset mocks if they were modified within tests,
    // but the current setup with jest.mock at the top level is often sufficient.
  });

  describe('constructor', () => {
    it('should initialize with DefaultLocale if no arguments are provided', () => {
      const req = new LocaleRequest();
      // DefaultLocale (en-US) is added.
      // DefaultLocaleLocale.get(en-US) might return something, but in our mock it doesn't have an entry, so nothing else added.
      // DefaultLocale (en-US) is added again, but `addToLocaleList` prevents duplicates.
      expect(req).toBeInstanceOf(LocaleRequest);
      expect(req).toBeInstanceOf(Array);
      expect(req).toHaveLength(1);
      expect(req[0]).toBe(DefaultLocale); // en-US
    });

    it('should initialize with a single locale string', () => {
      const req = new LocaleRequest(mockLocaleCodes.frFR);
      // Adds frFR.
      // DefaultLocaleLocale.get(frFR) has no mapping in mock -> adds nothing.
      // Adds DefaultLocale (enUS).
      expect(req).toHaveLength(2);
      expect(req).toContain(mockLocaleCodes.frFR);
      expect(req).toContain(DefaultLocale); // en-US
      expect(req[0]).toBe(mockLocaleCodes.frFR); // Order matters
      expect(req[1]).toBe(DefaultLocale);
    });

    it('should initialize with a single locale and add its mapped default', () => {
      const req = new LocaleRequest(mockLocaleCodes.enGB);
      // Adds enGB.
      // DefaultLocaleLocale.get(enGB) returns enUS (DefaultLocale) -> adds enUS.
      // Adds DefaultLocale (enUS) again, but it's already present -> no change.
      expect(req).toHaveLength(2);
      expect(req).toContain(mockLocaleCodes.enGB);
      expect(req).toContain(DefaultLocale); // en-US
      expect(req[0]).toBe(mockLocaleCodes.enGB);
      expect(req[1]).toBe(DefaultLocale);
    });

     it('should initialize with a single locale that maps to itself', () => {
       const req = new LocaleRequest(mockLocaleCodes.deDE);
       // Adds deDE.
       // DefaultLocaleLocale.get(deDE) returns deDE -> adds deDE (ignored as duplicate).
       // Adds DefaultLocale (enUS).
       expect(req).toHaveLength(2);
       expect(req).toContain(mockLocaleCodes.deDE);
       expect(req).toContain(DefaultLocale); // en-US
       expect(req[0]).toBe(mockLocaleCodes.deDE);
       expect(req[1]).toBe(DefaultLocale);
     });

    it('should initialize with an array of locales', () => {
      const locales: TestLocale[] = [mockLocaleCodes.frFR, mockLocaleCodes.deDE];
      const req = new LocaleRequest(locales);
      // Adds frFR.
      // DefaultLocaleLocale.get(frFR) -> no mapping -> adds nothing.
      // Adds deDE.
      // DefaultLocaleLocale.get(deDE) -> deDE (duplicate) -> adds nothing.
      // Adds DefaultLocale (enUS).
      expect(req).toHaveLength(3);
      expect(req).toContain(mockLocaleCodes.frFR);
      expect(req).toContain(mockLocaleCodes.deDE);
      expect(req).toContain(DefaultLocale); // en-US
      // Check order
      expect(req[0]).toBe(mockLocaleCodes.frFR);
      expect(req[1]).toBe(mockLocaleCodes.deDE);
      expect(req[2]).toBe(DefaultLocale);
    });

    it('should initialize with an array including mapped and default locales, handling duplicates', () => {
      const locales: TestLocale[] = [
        mockLocaleCodes.enGB, // Will add enGB, then enUS (from map)
        mockLocaleCodes.frFR, // Will add frFR
        DefaultLocale,        // Will add enUS (duplicate)
      ];
      const req = new LocaleRequest(locales);
      // Process enGB: adds enGB, adds enUS (from map). Current: [enGB, enUS]
      // Process frFR: adds frFR. Current: [enGB, enUS, frFR]
      // Process enUS: adds enUS (duplicate). Current: [enGB, enUS, frFR]
      // Process DefaultLocale (enUS) at the end: adds enUS (duplicate). Current: [enGB, enUS, frFR]
      expect(req).toHaveLength(3);
      expect(req).toContain(mockLocaleCodes.enGB);
      expect(req).toContain(DefaultLocale); // en-US
      expect(req).toContain(mockLocaleCodes.frFR);
      // Check order based on processing
      expect(req[0]).toBe(mockLocaleCodes.enGB);
      expect(req[1]).toBe(DefaultLocale); // en-US added via map from enGB
      expect(req[2]).toBe(mockLocaleCodes.frFR);
    });

    it('should initialize from another LocaleRequest instance', () => {
      const initialLocales: TestLocale[] = [mockLocaleCodes.deDE, mockLocaleCodes.esES];
      const initialReq = new LocaleRequest(initialLocales); // Contains [deDE, esES, enUS]
      const req = new LocaleRequest(initialReq);

      // Process deDE: adds deDE. Map -> deDE (dup). Current: [deDE]
      // Process esES: adds esES. Map -> no entry. Current: [deDE, esES]
      // Process enUS: adds enUS. Map -> no entry. Current: [deDE, esES, enUS]
      // Process DefaultLocale (enUS) at end: adds enUS (dup). Current: [deDE, esES, enUS]
      expect(req).toHaveLength(3);
      expect(req).toContain(mockLocaleCodes.deDE);
      expect(req).toContain(mockLocaleCodes.esES);
      expect(req).toContain(DefaultLocale); // en-US
      // Check order
      expect(req[0]).toBe(mockLocaleCodes.deDE);
      expect(req[1]).toBe(mockLocaleCodes.esES);
      expect(req[2]).toBe(DefaultLocale); // en-US (was the last element processed from initialReq)
    });

    it('should handle empty array input', () => {
        const req = new LocaleRequest([]);
        // Processes empty array.
        // Adds DefaultLocale (enUS).
        expect(req).toHaveLength(1);
        expect(req[0]).toBe(DefaultLocale); // en-US
    });
  });

  describe('toString()', () => {
    it('should return a comma-space separated string of locales', () => {
      const req = new LocaleRequest<MockLocaleCode>([mockLocaleCodes.frFR, mockLocaleCodes.deDE]);
      // Instance contains [frFR, deDE, enUS]
      expect(req.toString()).toBe('fr-FR, de-DE, en-US');
    });

    it('should return just the default locale string if initialized empty', () => {
      const req = new LocaleRequest();
      // Instance contains [enUS]
      expect(req.toString()).toBe('en-US');
    });
  });

  describe('Symbol.toPrimitive', () => {
    it('should return the same value as toString()', () => {
      const req = new LocaleRequest([mockLocaleCodes.frFR, mockLocaleCodes.deDE]);
      // Instance contains [frFR, deDE, enUS]
      const expectedString = 'fr-FR, de-DE, en-US';
      expect(req[Symbol.toPrimitive]()).toBe(expectedString);
      expect(String(req)).toBe(expectedString);
      expect('' + req).toBe(expectedString); // Test implicit conversion
    });
  });

  describe('isFit()', () => {
    let req: LocaleRequest<LocaleCode>;

    beforeEach(() => {
      // Setup a request instance for fit tests: [deDE, enGB, enUS]
      req = new LocaleRequest<MockLocaleCode>([mockLocaleCodes.deDE, mockLocaleCodes.enGB]);
      // Order becomes: deDE (added), enGB (added), enUS (added via map of enGB), enUS (added as default, duplicate)
      // Expected final order: [deDE, enGB, enUS]
      expect(Array.from(req)).toEqual([mockLocaleCodes.deDE, mockLocaleCodes.enGB, DefaultLocale]);
    });

    it('should return the 1-based index of the first matching locale from the input array', () => {
      const fitCheck: TestLocale[] = [mockLocaleCodes.frFR, mockLocaleCodes.enGB, mockLocaleCodes.deDE];
      // enGB is the first match in fitCheck that exists in req. Its index in fitCheck is 1.
      expect(req.isFit(fitCheck)).toBe(2); // 1-based index
    });

    it('should return the 1-based index if the first element matches', () => {
      const fitCheck: TestLocale[] = [mockLocaleCodes.deDE, mockLocaleCodes.enGB];
      // deDE is the first match. Its index in fitCheck is 0.
      expect(req.isFit(fitCheck)).toBe(1); // 1-based index
    });

    it('should return the 1-based index if the default locale matches', () => {
      const fitCheck: TestLocale[] = [mockLocaleCodes.frFR, mockLocaleCodes.esES, DefaultLocale];
      // enUS (DefaultLocale) is the first match. Its index in fitCheck is 2.
      expect(req.isFit(fitCheck)).toBe(3); // 1-based index
    });

    it('should return false if no locale in the input array matches', () => {
      const fitCheck: TestLocale[] = [mockLocaleCodes.frFR, mockLocaleCodes.esES];
      expect(req.isFit(fitCheck)).toBe(false);
    });

    it('should return false for an empty input array', () => {
      const fitCheck: TestLocale[] = [];
      expect(req.isFit(fitCheck)).toBe(false);
    });
  });
});
