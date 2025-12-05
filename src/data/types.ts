/**
 * Type definitions for grid puzzle data
 */

export interface GridPuzzleData {
  id: string;
  size: 4 | 5;
  layout: string[][];
  tiles: number[];
  solution: Record<string, number>;
}

export interface PuzzlesData {
  puzzles: GridPuzzleData[];
}
