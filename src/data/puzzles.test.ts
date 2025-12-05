import { describe, it, expect } from 'vitest';
import puzzles from './index';
import type { GridPuzzleData } from './types';

describe('Grid Puzzles Data', () => {
  it('should export an array of puzzles', () => {
    expect(Array.isArray(puzzles)).toBe(true);
    expect(puzzles.length).toBeGreaterThan(0);
  });

  it('should have at least 10 puzzles', () => {
    expect(puzzles.length).toBeGreaterThanOrEqual(10);
  });

  it('should have valid puzzle structure', () => {
    puzzles.forEach((puzzle: GridPuzzleData) => {
      expect(puzzle).toHaveProperty('id');
      expect(puzzle).toHaveProperty('size');
      expect(puzzle).toHaveProperty('layout');
      expect(puzzle).toHaveProperty('tiles');
      expect(puzzle).toHaveProperty('solution');
      
      expect(typeof puzzle.id).toBe('string');
      expect([4, 5]).toContain(puzzle.size);
      expect(Array.isArray(puzzle.layout)).toBe(true);
      expect(Array.isArray(puzzle.tiles)).toBe(true);
      expect(typeof puzzle.solution).toBe('object');
    });
  });

  it('should have unique puzzle IDs', () => {
    const ids = puzzles.map(p => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('should have tiles matching solution count', () => {
    puzzles.forEach((puzzle: GridPuzzleData) => {
      const solutionCount = Object.keys(puzzle.solution).length;
      const tilesCount = puzzle.tiles.length;
      expect(tilesCount).toBe(solutionCount);
    });
  });

  it('should have X markers in layout matching solution keys', () => {
    puzzles.forEach((puzzle: GridPuzzleData) => {
      let xCount = 0;
      puzzle.layout.forEach(row => {
        row.forEach(cell => {
          if (cell === 'X') xCount++;
        });
      });
      
      const solutionCount = Object.keys(puzzle.solution).length;
      expect(xCount).toBe(solutionCount);
    });
  });

  it('should have valid solution keys in row-col format', () => {
    puzzles.forEach((puzzle: GridPuzzleData) => {
      Object.keys(puzzle.solution).forEach(key => {
        expect(key).toMatch(/^\d+-\d+$/);
        
        const [row, col] = key.split('-').map(Number);
        expect(row).toBeGreaterThanOrEqual(0);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(puzzle.layout.length);
        expect(col).toBeLessThan(puzzle.layout[0].length);
      });
    });
  });

  it('should have solution values matching tiles', () => {
    puzzles.forEach((puzzle: GridPuzzleData) => {
      const solutionValues = Object.values(puzzle.solution).sort((a, b) => a - b);
      const sortedTiles = [...puzzle.tiles].sort((a, b) => a - b);
      
      expect(solutionValues).toEqual(sortedTiles);
    });
  });

  it('should have a mix of 4x4 and 5x5 puzzles', () => {
    const size4Count = puzzles.filter(p => p.size === 4).length;
    const size5Count = puzzles.filter(p => p.size === 5).length;
    
    expect(size4Count).toBeGreaterThan(0);
    expect(size5Count).toBeGreaterThan(0);
  });
});
