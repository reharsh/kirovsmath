import { describe, it, expect } from 'vitest';
import { getLCM, getGCD, getPrimeFactors, parsePrimeInput } from '../utils/mathUtils';

describe('Essentials Mode Unit Tests', () => {
  describe('Question Generation', () => {
    it('should generate valid LCM questions', () => {
      const num1 = 12;
      const num2 = 18;
      const answer = getLCM(num1, num2);
      
      expect(answer).toBe(36);
      expect(typeof answer).toBe('number');
    });

    it('should generate valid GCD questions', () => {
      const num1 = 12;
      const num2 = 18;
      const answer = getGCD(num1, num2);
      
      expect(answer).toBe(6);
      expect(typeof answer).toBe('number');
    });

    it('should generate valid prime factorization questions', () => {
      const num = 12;
      const answer = getPrimeFactors(num);
      
      expect(answer).toEqual([2, 2, 3]);
      expect(Array.isArray(answer)).toBe(true);
    });
  });

  describe('Answer Validation for LCM', () => {
    it('should accept correct LCM answer', () => {
      const num1 = 4;
      const num2 = 6;
      const correctAnswer = getLCM(num1, num2);
      
      expect(correctAnswer).toBe(12);
    });

    it('should reject incorrect LCM answer', () => {
      const num1 = 4;
      const num2 = 6;
      const correctAnswer = getLCM(num1, num2);
      const incorrectAnswer = 10;
      
      expect(incorrectAnswer).not.toBe(correctAnswer);
    });

    it('should handle LCM of coprime numbers', () => {
      const num1 = 7;
      const num2 = 11;
      const answer = getLCM(num1, num2);
      
      expect(answer).toBe(77);
    });
  });

  describe('Answer Validation for GCD', () => {
    it('should accept correct GCD answer', () => {
      const num1 = 24;
      const num2 = 36;
      const correctAnswer = getGCD(num1, num2);
      
      expect(correctAnswer).toBe(12);
    });

    it('should reject incorrect GCD answer', () => {
      const num1 = 24;
      const num2 = 36;
      const correctAnswer = getGCD(num1, num2);
      const incorrectAnswer = 6;
      
      expect(incorrectAnswer).not.toBe(correctAnswer);
    });

    it('should handle GCD of coprime numbers', () => {
      const num1 = 7;
      const num2 = 11;
      const answer = getGCD(num1, num2);
      
      expect(answer).toBe(1);
    });
  });

  describe('Answer Validation for Prime Factorization', () => {
    it('should accept correct prime factorization in order', () => {
      const num = 12;
      const correctFactors = getPrimeFactors(num);
      const userInput = '2 2 3';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).toEqual(correctFactors);
    });

    it('should accept correct prime factorization in different order', () => {
      const num = 12;
      const correctFactors = getPrimeFactors(num).sort((a, b) => a - b);
      const userInput = '3 2 2';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).toEqual(correctFactors);
    });

    it('should accept prime factorization with reversed order', () => {
      const num = 30;
      const correctFactors = getPrimeFactors(num).sort((a, b) => a - b);
      const userInput = '5 3 2';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).toEqual(correctFactors);
    });

    it('should reject incorrect prime factorization', () => {
      const num = 12;
      const correctFactors = getPrimeFactors(num);
      const userInput = '2 3 3';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).not.toEqual(correctFactors);
    });

    it('should handle prime numbers', () => {
      const num = 7;
      const factors = getPrimeFactors(num);
      
      expect(factors).toEqual([7]);
    });

    it('should handle composite numbers with multiple factors', () => {
      const num = 60;
      const factors = getPrimeFactors(num);
      
      expect(factors).toEqual([2, 2, 3, 5]);
    });

    it('should reject invalid input with non-numeric characters', () => {
      const userInput = '2 a 3';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).toBe(null);
    });

    it('should reject input with numbers less than 2', () => {
      const userInput = '1 2 3';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).toBe(null);
    });

    it('should handle extra whitespace in input', () => {
      const userInput = '  2   2   3  ';
      const parsedInput = parsePrimeInput(userInput);
      
      expect(parsedInput).toEqual([2, 2, 3]);
    });
  });
});
