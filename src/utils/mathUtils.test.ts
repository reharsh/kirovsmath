import { describe, it, expect } from 'vitest';
import { getGCD, getLCM, getPrimeFactors, parsePrimeInput } from './mathUtils';
import fc from 'fast-check';

describe('Mathematical Utility Functions', () => {
  describe('getGCD', () => {
    it('should calculate GCD of two positive integers', () => {
      expect(getGCD(12, 8)).toBe(4);
      expect(getGCD(48, 18)).toBe(6);
      expect(getGCD(100, 50)).toBe(50);
    });

    it('should handle when one number is a multiple of the other', () => {
      expect(getGCD(10, 5)).toBe(5);
      expect(getGCD(21, 7)).toBe(7);
    });

    it('should handle coprime numbers (GCD = 1)', () => {
      expect(getGCD(13, 7)).toBe(1);
      expect(getGCD(25, 16)).toBe(1);
    });

    it('should handle when one number is 0', () => {
      expect(getGCD(5, 0)).toBe(5);
      expect(getGCD(0, 7)).toBe(7);
    });

    it('should handle negative numbers', () => {
      expect(getGCD(-12, 8)).toBe(4);
      expect(getGCD(12, -8)).toBe(4);
      expect(getGCD(-12, -8)).toBe(4);
    });
  });

  describe('getLCM', () => {
    it('should calculate LCM of two positive integers', () => {
      expect(getLCM(4, 6)).toBe(12);
      expect(getLCM(12, 8)).toBe(24);
      expect(getLCM(3, 5)).toBe(15);
    });

    it('should handle when one number is a multiple of the other', () => {
      expect(getLCM(10, 5)).toBe(10);
      expect(getLCM(21, 7)).toBe(21);
    });

    it('should handle coprime numbers', () => {
      expect(getLCM(7, 13)).toBe(91);
      expect(getLCM(5, 11)).toBe(55);
    });

    it('should handle when one number is 0', () => {
      expect(getLCM(5, 0)).toBe(0);
      expect(getLCM(0, 7)).toBe(0);
    });

    it('should handle negative numbers', () => {
      expect(getLCM(-4, 6)).toBe(12);
      expect(getLCM(4, -6)).toBe(12);
      expect(getLCM(-4, -6)).toBe(12);
    });
  });

  describe('getPrimeFactors', () => {
    it('should calculate prime factors of composite numbers', () => {
      expect(getPrimeFactors(12)).toEqual([2, 2, 3]);
      expect(getPrimeFactors(30)).toEqual([2, 3, 5]);
      expect(getPrimeFactors(100)).toEqual([2, 2, 5, 5]);
    });

    it('should handle prime numbers', () => {
      expect(getPrimeFactors(7)).toEqual([7]);
      expect(getPrimeFactors(13)).toEqual([13]);
      expect(getPrimeFactors(97)).toEqual([97]);
    });

    it('should handle edge case of 1', () => {
      expect(getPrimeFactors(1)).toEqual([]);
    });

    it('should handle edge case of 2', () => {
      expect(getPrimeFactors(2)).toEqual([2]);
    });

    it('should handle powers of 2', () => {
      expect(getPrimeFactors(8)).toEqual([2, 2, 2]);
      expect(getPrimeFactors(16)).toEqual([2, 2, 2, 2]);
    });

    it('should handle larger composite numbers', () => {
      expect(getPrimeFactors(60)).toEqual([2, 2, 3, 5]);
      expect(getPrimeFactors(84)).toEqual([2, 2, 3, 7]);
    });

    it('should handle negative numbers by taking absolute value', () => {
      expect(getPrimeFactors(-12)).toEqual([2, 2, 3]);
    });
  });

  describe('parsePrimeInput', () => {
    it('should parse valid space-separated numbers and sort them', () => {
      expect(parsePrimeInput('2 3 5')).toEqual([2, 3, 5]);
      expect(parsePrimeInput('5 2 3')).toEqual([2, 3, 5]);
      expect(parsePrimeInput('7 2 2 3')).toEqual([2, 2, 3, 7]);
    });

    it('should handle extra whitespace', () => {
      expect(parsePrimeInput('  2   3   5  ')).toEqual([2, 3, 5]);
      expect(parsePrimeInput('2  3')).toEqual([2, 3]);
    });

    it('should handle single number', () => {
      expect(parsePrimeInput('7')).toEqual([7]);
    });

    it('should reject empty input', () => {
      expect(parsePrimeInput('')).toBeNull();
      expect(parsePrimeInput('   ')).toBeNull();
    });

    it('should reject non-numeric input', () => {
      expect(parsePrimeInput('2 abc 3')).toBeNull();
      expect(parsePrimeInput('hello')).toBeNull();
    });

    it('should reject numbers less than 2', () => {
      expect(parsePrimeInput('0 2 3')).toBeNull();
      expect(parsePrimeInput('1 2 3')).toBeNull();
      expect(parsePrimeInput('-5 2 3')).toBeNull();
    });

    it('should reject decimal numbers', () => {
      expect(parsePrimeInput('2.5 3')).toBeNull();
      expect(parsePrimeInput('2 3.14')).toBeNull();
    });

    it('should handle various orderings correctly', () => {
      const input1 = parsePrimeInput('3 2 5');
      const input2 = parsePrimeInput('5 3 2');
      const input3 = parsePrimeInput('2 5 3');
      
      expect(input1).toEqual([2, 3, 5]);
      expect(input2).toEqual([2, 3, 5]);
      expect(input3).toEqual([2, 3, 5]);
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * Feature: death-vs-math, Property 9: LCM/GCD validation correctness
     * For any LCM or GCD question with given numbers, the validation function
     * must accept the mathematically correct answer and reject all incorrect answers.
     * Validates: Requirements 3.2
     */
    it('Property 9: LCM/GCD validation correctness', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }), // First number
          fc.integer({ min: 1, max: 100 }), // Second number
          (a, b) => {
            // Calculate the correct LCM and GCD
            const correctLCM = getLCM(a, b);
            const correctGCD = getGCD(a, b);
            
            // Property 1: LCM must be greater than or equal to both numbers
            expect(correctLCM).toBeGreaterThanOrEqual(a);
            expect(correctLCM).toBeGreaterThanOrEqual(b);
            
            // Property 2: GCD must be less than or equal to both numbers
            expect(correctGCD).toBeLessThanOrEqual(a);
            expect(correctGCD).toBeLessThanOrEqual(b);
            
            // Property 3: GCD must divide both numbers evenly
            expect(a % correctGCD).toBe(0);
            expect(b % correctGCD).toBe(0);
            
            // Property 4: LCM must be divisible by both numbers
            expect(correctLCM % a).toBe(0);
            expect(correctLCM % b).toBe(0);
            
            // Property 5: LCM * GCD = a * b (fundamental relationship)
            expect(correctLCM * correctGCD).toBe(a * b);
            
            // Property 6: GCD is the largest divisor - any larger number shouldn't divide both
            if (correctGCD < Math.min(a, b)) {
              const largerDivisor = correctGCD + 1;
              const dividesBoth = (a % largerDivisor === 0) && (b % largerDivisor === 0);
              expect(dividesBoth).toBe(false);
            }
            
            // Property 7: LCM is the smallest common multiple - any smaller positive number shouldn't be divisible by both
            if (correctLCM > Math.max(a, b)) {
              const smallerMultiple = correctLCM - 1;
              const divisibleByBoth = (smallerMultiple % a === 0) && (smallerMultiple % b === 0);
              expect(divisibleByBoth).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 10: Prime factorization order independence
     * For any prime factorization question, the validation must accept
     * any permutation of the correct prime factors, ensuring that input order
     * does not affect validity.
     * Validates: Requirements 3.3
     */
    it('Property 10: Prime factorization order independence', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 200 }), // Generate numbers to factorize
          (n) => {
            // Get the correct prime factors
            const correctFactors = getPrimeFactors(n);
            
            // If there are no factors or only one factor, order doesn't matter
            if (correctFactors.length <= 1) {
              const input = correctFactors.join(' ');
              const parsed = parsePrimeInput(input);
              expect(parsed).toEqual(correctFactors);
              return;
            }
            
            // Generate a shuffled version of the factors
            const shuffled = [...correctFactors];
            for (let i = shuffled.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            
            // Create input strings from both orderings
            const originalInput = correctFactors.join(' ');
            const shuffledInput = shuffled.join(' ');
            
            // Parse both inputs
            const parsedOriginal = parsePrimeInput(originalInput);
            const parsedShuffled = parsePrimeInput(shuffledInput);
            
            // Both should parse successfully
            expect(parsedOriginal).not.toBeNull();
            expect(parsedShuffled).not.toBeNull();
            
            // Both should produce the same sorted result
            expect(parsedOriginal).toEqual(parsedShuffled);
            
            // Both should equal the sorted correct factors
            const sortedCorrect = [...correctFactors].sort((a, b) => a - b);
            expect(parsedOriginal).toEqual(sortedCorrect);
            expect(parsedShuffled).toEqual(sortedCorrect);
            
            // Verify that the parsed result, when multiplied together, equals n
            const product = parsedOriginal!.reduce((acc, val) => acc * val, 1);
            expect(product).toBe(n);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
