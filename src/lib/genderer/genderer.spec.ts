import { Genderer } from './genderer.ts';

// Assuming DeclinationItem is defined in '../../types' based on the context
// Let's define a mock type for testing purposes if the actual type isn't easily importable
// or if we want to isolate the test.
// Based on usage in GermanGenderer, it looks like:
type DeclinationItem = [string | string[]] | [string, string | string[]];

// Helper class to expose the protected static method for testing
class TestGenderer extends Genderer {
  public static testCompareStructure(item1: DeclinationItem, item2: DeclinationItem): boolean {
    // Access the protected static method from the parent class
    return Genderer.compareStructure(item1, item2);
  }
}

describe('Genderer', () => {
  let genderer: Genderer;

  beforeEach(() => {
    genderer = new Genderer();
  });

  describe('constructor', () => {
    it('should create an instance of Genderer', () => {
      expect(genderer).toBeInstanceOf(Genderer);
    });
  });

  describe('gender', () => {
    it('should return undefined by default', () => {
      const femaleItem: DeclinationItem = ['woman'];
      const maleItem: DeclinationItem = ['man'];
      expect(genderer.gender(femaleItem, maleItem)).toBeUndefined();
    });

    it('should return undefined even with complex items', () => {
      const femaleItem: DeclinationItem = ['the', 'woman'];
      const maleItem: DeclinationItem = ['the', 'man'];
      expect(genderer.gender(femaleItem, maleItem)).toBeUndefined();
    });

     it('should return undefined when items have different structures (though compareStructure is separate)', () => {
       const femaleItem: DeclinationItem = ['woman'];
       const maleItem: DeclinationItem = ['the', 'man'];
       // The base class doesn't even check structure, it just returns undefined
       expect(genderer.gender(femaleItem, maleItem)).toBeUndefined();
     });
  });

  describe('compareStructure (tested via TestGenderer)', () => {
    // Test cases for length differences
    it('should return false if items have different lengths', () => {
      const item1: DeclinationItem = ['one'];
      const item2: DeclinationItem = ['one', 'two'];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
      expect(TestGenderer.testCompareStructure(item2, item1)).toBe(false);
    });

    // Test cases for length 1
    it('should return true for length 1 items with matching string types', () => {
      const item1: DeclinationItem = ['one'];
      const item2: DeclinationItem = ['another'];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(true);
    });

    it('should return true for length 1 items with matching array types and same array length', () => {
      const item1: DeclinationItem = [['a', 'b']];
      const item2: DeclinationItem = [['c', 'd']];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(true);
    });

    it('should return false for length 1 items with different types (string vs array)', () => {
      const item1: DeclinationItem = ['one'];
      const item2: DeclinationItem = [['one']];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
      expect(TestGenderer.testCompareStructure(item2, item1)).toBe(false);
    });

    it('should return false for length 1 items with array types but different array lengths', () => {
      const item1: DeclinationItem = [['a', 'b']];
      const item2: DeclinationItem = [['c', 'd', 'e']];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
    });

    // Test cases for length 2
    it('should return true for length 2 items with matching string/string types', () => {
      const item1: DeclinationItem = ['det1', 'noun1'];
      const item2: DeclinationItem = ['det2', 'noun2'];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(true);
    });

    it('should return true for length 2 items with matching string/array types and same array length', () => {
      const item1: DeclinationItem = ['det1', ['noun', 'part']];
      const item2: DeclinationItem = ['det2', ['other', 'part']];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(true);
    });

     it('should return true for length 2 items with matching array/string types and same array length', () => {
       // This case is less likely based on GermanGenderer but technically possible
       const item1: DeclinationItem = [['det', 'part'], 'noun1'] as unknown as DeclinationItem;
       const item2: DeclinationItem = [['other', 'part'], 'noun2'] as unknown as DeclinationItem;
       expect(TestGenderer.testCompareStructure(item1, item2)).toBe(true);
     });

     it('should return true for length 2 items with matching array/array types and same array lengths', () => {
        // This case is less likely based on GermanGenderer but technically possible
       const item1: DeclinationItem = [['det', 'part'], ['noun', 'part']] as unknown as DeclinationItem;
       const item2: DeclinationItem = [['other', 'part'], ['another', 'part']] as unknown as DeclinationItem;
       expect(TestGenderer.testCompareStructure(item1, item2)).toBe(true);
     });

    it('should return false for length 2 items if first element types differ (string vs array)', () => {
      const item1: DeclinationItem = ['det1', 'noun1'];
      const item2: DeclinationItem = [['det2'], 'noun2'] as unknown as DeclinationItem;
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
      expect(TestGenderer.testCompareStructure(item2, item1)).toBe(false);
    });

    it('should return false for length 2 items if second element types differ (string vs array)', () => {
      const item1: DeclinationItem = ['det1', 'noun1'];
      const item2: DeclinationItem = ['det2', ['noun2']];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
      expect(TestGenderer.testCompareStructure(item2, item1)).toBe(false);
    });

    it('should return false for length 2 items if first elements are arrays with different lengths', () => {
      const item1: DeclinationItem = [['det'], 'noun1'] as unknown as DeclinationItem;
      const item2: DeclinationItem = [['det', 'part'], 'noun2'] as unknown as DeclinationItem;
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
    });

    it('should return false for length 2 items if second elements are arrays with different lengths', () => {
      const item1: DeclinationItem = ['det1', ['noun']];
      const item2: DeclinationItem = ['det2', ['noun', 'part']];
      expect(TestGenderer.testCompareStructure(item1, item2)).toBe(false);
    });

     it('should return false for length 2 items if second element is missing (edge case, should be caught by length check)', () => {
       const item1 = ['det1', 'noun1'] as DeclinationItem;
       const item2 = ['det2'] as unknown as DeclinationItem; // Force incorrect type for test
       // This comparison relies on the initial length check, which is tested separately.
       // If length check passed incorrectly, this *might* fail later.
       // We primarily test the type/array length checks here assuming length check works.
       // Let's test the explicit null/undefined case for the second element if possible.
       const item3: DeclinationItem = ['det1', 'noun1'];
       const item4: any = ['det2', undefined]; // Simulate potential JS runtime issue
       expect(TestGenderer.testCompareStructure(item3, item4)).toBe(false); // Checks typeof item1[1] !== typeof item2[1]

       const item5: DeclinationItem = ['det1', ['noun']];
       const item6: any = ['det2', undefined];
       expect(TestGenderer.testCompareStructure(item5, item6)).toBe(false); // Checks typeof item1[1] !== typeof item2[1]
     });
  });
});
