import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { generateEquation, getDifficultyParams } from './RapidFire';

describe('RapidFire Component', () => {
  describe('getDifficultyParams', () => {
    it('should return easy difficulty for scores 0-10', () => {
      const params = getDifficultyParams(5);
      expect(params.max).toBe(20);
      expect(params.operators).toEqual(['+', '-']);
      expect(params.allowNegative).toBeUndefined();
    });

    it('should return medium difficulty for scores 11-20', () => {
      const params = getDifficultyParams(15);
      expect(params.max).toBe(50);
      expect(params.operators).toEqual(['+', '-', '*']);
      expect(params.allowNegative).toBeUndefined();
    });

    it('should return hard difficulty for scores 21+', () => {
      const params = getDifficultyParams(25);
      expect(params.max).toBe(50);
      expect(params.operators).toEqual(['+', '-', '*', '/']);
      expect(params.allowNegative).toBe(true);
    });
  });

  describe('Unit Tests', () => {
    describe('Difficulty Scaling at Score Thresholds', () => {
      it('should use easy difficulty at score 10 (threshold boundary)', () => {
        const params = getDifficultyParams(10);
        expect(params.max).toBe(20);
        expect(params.operators).toEqual(['+', '-']);
        expect(params.allowNegative).toBeUndefined();
      });

      it('should transition to medium difficulty at score 11', () => {
        const params = getDifficultyParams(11);
        expect(params.max).toBe(50);
        expect(params.operators).toEqual(['+', '-', '*']);
        expect(params.allowNegative).toBeUndefined();
      });

      it('should use medium difficulty at score 20 (threshold boundary)', () => {
        const params = getDifficultyParams(20);
        expect(params.max).toBe(50);
        expect(params.operators).toEqual(['+', '-', '*']);
        expect(params.allowNegative).toBeUndefined();
      });

      it('should transition to hard difficulty at score 21', () => {
        const params = getDifficultyParams(21);
        expect(params.max).toBe(50);
        expect(params.operators).toEqual(['+', '-', '*', '/']);
        expect(params.allowNegative).toBe(true);
      });

      it('should maintain hard difficulty for high scores', () => {
        const params = getDifficultyParams(100);
        expect(params.max).toBe(50);
        expect(params.operators).toEqual(['+', '-', '*', '/']);
        expect(params.allowNegative).toBe(true);
      });
    });

    describe('Division Equation Generation', () => {
      it('should generate division equations with integer results', () => {
        // Generate multiple division equations to test consistency
        for (let i = 0; i < 20; i++) {
          const equation = generateEquation(25); // Score 25 allows division
          
          if (equation.operator === '/') {
            // Verify no division by zero
            expect(equation.operandB).not.toBe(0);
            expect(equation.operandB).toBeGreaterThan(0);
            
            // Verify integer result
            expect(equation.operandA % equation.operandB).toBe(0);
            expect(Number.isInteger(equation.answer)).toBe(true);
            
            // Verify answer is correct
            expect(equation.answer).toBe(equation.operandA / equation.operandB);
          }
        }
      });

      it('should not generate division by zero', () => {
        // Generate many equations to ensure no division by zero occurs
        for (let i = 0; i < 50; i++) {
          const equation = generateEquation(30);
          
          if (equation.operator === '/') {
            expect(equation.operandB).not.toBe(0);
          }
        }
      });

      it('should generate valid divisors (between 2 and max)', () => {
        for (let i = 0; i < 20; i++) {
          const equation = generateEquation(25);
          
          if (equation.operator === '/') {
            expect(equation.operandB).toBeGreaterThanOrEqual(2);
            expect(equation.operandB).toBeLessThanOrEqual(50);
          }
        }
      });
    });

    describe('Answer Validation Logic', () => {
      it('should calculate correct answer for addition', () => {
        const equation = generateEquation(5);
        
        // Force an addition equation by generating until we get one
        let additionEquation = equation;
        for (let i = 0; i < 50 && additionEquation.operator !== '+'; i++) {
          additionEquation = generateEquation(5);
        }
        
        if (additionEquation.operator === '+') {
          const expectedAnswer = additionEquation.operandA + additionEquation.operandB;
          expect(additionEquation.answer).toBe(expectedAnswer);
        }
      });

      it('should calculate correct answer for subtraction', () => {
        const equation = generateEquation(5);
        
        // Force a subtraction equation
        let subtractionEquation = equation;
        for (let i = 0; i < 50 && subtractionEquation.operator !== '-'; i++) {
          subtractionEquation = generateEquation(5);
        }
        
        if (subtractionEquation.operator === '-') {
          const expectedAnswer = subtractionEquation.operandA - subtractionEquation.operandB;
          expect(subtractionEquation.answer).toBe(expectedAnswer);
        }
      });

      it('should calculate correct answer for multiplication', () => {
        // Use score 15 to enable multiplication
        const equation = generateEquation(15);
        
        // Force a multiplication equation
        let multiplicationEquation = equation;
        for (let i = 0; i < 50 && multiplicationEquation.operator !== '*'; i++) {
          multiplicationEquation = generateEquation(15);
        }
        
        if (multiplicationEquation.operator === '*') {
          const expectedAnswer = multiplicationEquation.operandA * multiplicationEquation.operandB;
          expect(multiplicationEquation.answer).toBe(expectedAnswer);
        }
      });

      it('should calculate correct answer for division', () => {
        // Use score 25 to enable division
        const equation = generateEquation(25);
        
        // Force a division equation
        let divisionEquation = equation;
        for (let i = 0; i < 50 && divisionEquation.operator !== '/'; i++) {
          divisionEquation = generateEquation(25);
        }
        
        if (divisionEquation.operator === '/') {
          const expectedAnswer = divisionEquation.operandA / divisionEquation.operandB;
          expect(divisionEquation.answer).toBe(expectedAnswer);
          expect(Number.isInteger(divisionEquation.answer)).toBe(true);
        }
      });

      it('should not generate negative results for easy difficulty', () => {
        // Generate many equations at easy difficulty
        for (let i = 0; i < 30; i++) {
          const equation = generateEquation(5);
          
          if (equation.operator === '-') {
            expect(equation.answer).toBeGreaterThanOrEqual(0);
          }
        }
      });

      it('should allow negative results for hard difficulty', () => {
        // At hard difficulty, negative results are allowed
        // We just verify the answer is calculated correctly
        const equation = generateEquation(25);
        
        if (equation.operator === '-') {
          const expectedAnswer = equation.operandA - equation.operandB;
          expect(equation.answer).toBe(expectedAnswer);
          // Answer can be negative at this difficulty
        }
      });
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * Feature: death-vs-math, Property 1: Equation generation validity
     * For any generated arithmetic equation in Rapid Fire mode,
     * the equation must contain exactly two integer operands and
     * one operator from the valid set [+, -, *, /], and division
     * operations must produce integer results.
     * Validates: Requirements 1.1
     */
    it('Property 1: Equation generation validity', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }), // Score value to test different difficulties
          (score) => {
            // Generate an equation based on the score
            const equation = generateEquation(score);
            
            // Property 1: operandA must be an integer
            expect(Number.isInteger(equation.operandA)).toBe(true);
            
            // Property 2: operandB must be an integer
            expect(Number.isInteger(equation.operandB)).toBe(true);
            
            // Property 3: operator must be from the valid set
            const validOperators = ['+', '-', '*', '/'];
            expect(validOperators.includes(equation.operator)).toBe(true);
            
            // Property 4: answer must be an integer
            expect(Number.isInteger(equation.answer)).toBe(true);
            
            // Property 5: For division operations, result must be an integer
            if (equation.operator === '/') {
              // Division must produce integer results
              expect(equation.operandA % equation.operandB).toBe(0);
              expect(equation.answer).toBe(equation.operandA / equation.operandB);
              
              // Divisor must not be 0
              expect(equation.operandB).not.toBe(0);
            }
            
            // Property 6: Verify the answer is mathematically correct
            let expectedAnswer: number;
            switch (equation.operator) {
              case '+':
                expectedAnswer = equation.operandA + equation.operandB;
                break;
              case '-':
                expectedAnswer = equation.operandA - equation.operandB;
                break;
              case '*':
                expectedAnswer = equation.operandA * equation.operandB;
                break;
              case '/':
                expectedAnswer = equation.operandA / equation.operandB;
                break;
              default:
                expectedAnswer = 0;
            }
            expect(equation.answer).toBe(expectedAnswer);
            
            // Property 7: Operator must be valid for the difficulty level
            const params = getDifficultyParams(score);
            expect(params.operators.includes(equation.operator)).toBe(true);
            
            // Property 8: For easy difficulty (score < 11), negative results should not occur
            if (score < 11 && equation.operator === '-') {
              expect(equation.answer).toBeGreaterThanOrEqual(0);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
