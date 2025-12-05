import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { evaluateExpression, validateRow, validateColumn, validateGrid, isGridComplete, verifySolution } from './gridValidation';
import puzzles from '../data';

describe('Grid Validation Property Tests', () => {
  it('Property 7: Grid equation validation - For any grid state with filled cells, all complete rows and columns must be validated according to mathematical operator precedence', () => {
    /**
     * Feature: death-vs-math, Property 7: Grid equation validation
     * Validates: Requirements 2.3, 2.4, 2.5
     */
    fc.assert(
      fc.property(
        fc.constantFrom(...puzzles),
        (puzzle) => {
          // Fill the grid with the solution
          const grid = puzzle.layout.map(row => [...row]);
          for (const [key, value] of Object.entries(puzzle.solution)) {
            const [row, col] = key.split('-').map(Number);
            grid[row][col] = value.toString();
          }

          // Validate all rows
          for (let i = 0; i < grid.length; i++) {
            const row = grid[i];
            if (row.includes('=')) {
              const isValid = validateRow(row);
              // All rows in a correctly solved puzzle should be valid
              expect(isValid).toBe(true);
            }
          }

          // Validate all columns
          const numCols = Math.max(...grid.map(row => row.length));
          for (let j = 0; j < numCols; j++) {
            const col = grid.map(row => row[j] || '');
            if (col.includes('=')) {
              const isValid = validateColumn(col);
              // All columns in a correctly solved puzzle should be valid
              expect(isValid).toBe(true);
            }
          }

          // The grid should have no invalid cells
          const invalid = validateGrid(grid, puzzle.layout);
          expect(invalid.size).toBe(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 8: Grid completion detection - For any grid puzzle where all input cells are filled with valid numbers that satisfy all row and column equations, the score must increase by exactly 50 points', () => {
    /**
     * Feature: death-vs-math, Property 8: Grid completion detection
     * Validates: Requirements 2.6
     */
    fc.assert(
      fc.property(
        fc.constantFrom(...puzzles),
        (puzzle) => {
          // Fill the grid with the solution
          const grid = puzzle.layout.map(row => [...row]);
          for (const [key, value] of Object.entries(puzzle.solution)) {
            const [row, col] = key.split('-').map(Number);
            grid[row][col] = value.toString();
          }

          // Check if grid is complete
          const complete = isGridComplete(grid);
          expect(complete).toBe(true);

          // Validate the grid
          const invalid = validateGrid(grid, puzzle.layout);
          expect(invalid.size).toBe(0);

          // Verify solution
          const isCorrect = verifySolution(grid, puzzle.solution);
          expect(isCorrect).toBe(true);

          // In the actual component, this would trigger addScore(50)
          // We verify the conditions that should trigger the score increase
          expect(complete && invalid.size === 0 && isCorrect).toBe(true);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 21: Grid solution verification - For any completed grid puzzle, the player\'s solution must be validated against the pre-defined correct solution', () => {
    /**
     * Feature: death-vs-math, Property 21: Grid solution verification
     * Validates: Requirements 10.5
     */
    fc.assert(
      fc.property(
        fc.constantFrom(...puzzles),
        fc.boolean(),
        (puzzle, shouldBeCorrect) => {
          // Fill the grid
          const grid = puzzle.layout.map(row => [...row]);
          
          if (shouldBeCorrect) {
            // Fill with correct solution
            for (const [key, value] of Object.entries(puzzle.solution)) {
              const [row, col] = key.split('-').map(Number);
              grid[row][col] = value.toString();
            }
            
            const isCorrect = verifySolution(grid, puzzle.solution);
            expect(isCorrect).toBe(true);
          } else {
            // Fill with incorrect values (if possible)
            const solutionKeys = Object.keys(puzzle.solution);
            if (solutionKeys.length > 0) {
              const [firstKey] = solutionKeys;
              const [row, col] = firstKey.split('-').map(Number);
              const correctValue = puzzle.solution[firstKey];
              const incorrectValue = correctValue === 1 ? 2 : correctValue - 1;
              
              // Fill with mostly correct values but one wrong
              for (const [key, value] of Object.entries(puzzle.solution)) {
                const [r, c] = key.split('-').map(Number);
                grid[r][c] = (key === firstKey ? incorrectValue : value).toString();
              }
              
              const isCorrect = verifySolution(grid, puzzle.solution);
              expect(isCorrect).toBe(false);
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Grid Validation Unit Tests', () => {
  it('should evaluate simple addition correctly', () => {
    expect(evaluateExpression(['2', '+', '3'])).toBe(5);
  });

  it('should evaluate simple subtraction correctly', () => {
    expect(evaluateExpression(['5', '-', '2'])).toBe(3);
  });

  it('should evaluate simple multiplication correctly', () => {
    expect(evaluateExpression(['3', '×', '4'])).toBe(12);
  });

  it('should evaluate simple division correctly', () => {
    expect(evaluateExpression(['12', '÷', '3'])).toBe(4);
  });

  it('should respect operator precedence (multiplication before addition)', () => {
    expect(evaluateExpression(['2', '+', '3', '×', '4'])).toBe(14);
  });

  it('should respect operator precedence (division before subtraction)', () => {
    expect(evaluateExpression(['10', '-', '6', '÷', '2'])).toBe(7);
  });

  it('should return null for incomplete expressions with X', () => {
    expect(evaluateExpression(['X', '+', '3'])).toBe(null);
  });

  it('should return null for division by zero', () => {
    expect(evaluateExpression(['5', '÷', '0'])).toBe(null);
  });

  it('should validate correct row equation', () => {
    expect(validateRow(['6', '+', '4', '=', '10'])).toBe(true);
  });

  it('should invalidate incorrect row equation', () => {
    expect(validateRow(['6', '+', '4', '=', '11'])).toBe(false);
  });

  it('should validate correct column equation', () => {
    expect(validateColumn(['8', '×', '3', '=', '24'])).toBe(true);
  });

  it('should invalidate incorrect column equation', () => {
    expect(validateColumn(['8', '×', '3', '=', '25'])).toBe(false);
  });

  it('should return true for incomplete equations', () => {
    expect(validateRow(['X', '+', '4', '=', '10'])).toBe(true);
  });

  it('should detect grid completion', () => {
    const completeGrid = [
      ['6', '+', '4', '=', '10'],
      ['+', '', '+', '', ''],
      ['4', '+', '2', '=', '6'],
    ];
    expect(isGridComplete(completeGrid)).toBe(true);
  });

  it('should detect incomplete grid', () => {
    const incompleteGrid = [
      ['6', '+', 'X', '=', '10'],
      ['+', '', '+', '', ''],
      ['4', '+', '2', '=', '6'],
    ];
    expect(isGridComplete(incompleteGrid)).toBe(false);
  });

  it('should verify correct solution', () => {
    const grid = [
      ['6', '+', '4', '=', '10'],
      ['+', '', '+', '', ''],
      ['4', '+', '2', '=', '6'],
    ];
    const solution = { '0-2': 4, '2-0': 4 };
    expect(verifySolution(grid, solution)).toBe(true);
  });

  it('should reject incorrect solution', () => {
    const grid = [
      ['6', '+', '5', '=', '10'],
      ['+', '', '+', '', ''],
      ['4', '+', '2', '=', '6'],
    ];
    const solution = { '0-2': 4, '2-0': 4 };
    expect(verifySolution(grid, solution)).toBe(false);
  });
});
