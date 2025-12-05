/**
 * Grid puzzle data exports
 */

import puzzlesData from './puzzles.json';
import type { GridPuzzleData, PuzzlesData } from './types';

export type { GridPuzzleData, PuzzlesData };
export const puzzles: GridPuzzleData[] = (puzzlesData as any).puzzles;
export default puzzles;
