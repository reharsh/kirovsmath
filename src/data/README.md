# Grid Puzzle Data

This directory contains pre-validated grid puzzles for the Death vs Math game.

## Files

- **puzzles.json**: Contains 15 pre-validated grid puzzles (mix of 4x4 and 5x5)
- **types.ts**: TypeScript type definitions for puzzle data structures
- **index.ts**: Main export file for importing puzzles into the application
- **validatePuzzles.ts**: Validation script to ensure puzzle correctness
- **README.md**: This file

## Puzzle Structure

Each puzzle follows this structure:

```typescript
interface GridPuzzleData {
  id: string;              // Unique identifier (e.g., "puzzle-001")
  size: 4 | 5;            // Grid size (4x4 or 5x5)
  layout: string[][];     // 2D array with numbers, operators, or 'X' for input cells
  tiles: number[];        // Available number tiles for the player
  solution: Record<string, number>; // Map of "row-col" to correct number
}
```

## Grid Layout Format

The layout is a 2D array representing a crossword-style math grid:

- **Numbers**: Fixed cells with pre-filled values
- **Operators**: `+`, `-`, `×`, `÷`
- **X**: Empty cells where players place tiles
- **=**: Equation separator
- **Empty strings**: Visual separators between equations

Example layout (4x4):
```
["6", "+", "X", "=", "10"]  // Row equation: 6 + 4 = 10
["+", "", "+", "", ""]      // Operator row (visual separator)
["X", "+", "2", "=", "6"]   // Row equation: 4 + 2 = 6
["=", "", "=", "", ""]      // Equals row (visual separator)
["10", "", "X", "", ""]     // Column results: 10 and 6
```

## Validation

All puzzles are pre-validated to ensure:

1. **Mathematical correctness**: All horizontal and vertical equations evaluate correctly
2. **Unique solution**: Each puzzle has exactly one valid solution
3. **Tile sufficiency**: The number of tiles matches the number of input cells
4. **Operator precedence**: Multiplication and division are evaluated before addition and subtraction

To validate puzzles, run:

```bash
npx tsx src/data/validatePuzzles.ts
```

## Usage

Import puzzles in your components:

```typescript
import puzzles from '@/data';
// or
import { puzzles, type GridPuzzleData } from '@/data';

// Get a random puzzle
const randomPuzzle = puzzles[Math.floor(Math.random() * puzzles.length)];

// Get a specific puzzle
const puzzle = puzzles.find(p => p.id === 'puzzle-001');
```

## Adding New Puzzles

To add new puzzles:

1. Add the puzzle data to `puzzles.json`
2. Ensure the puzzle follows the structure defined in `types.ts`
3. Run the validation script to verify correctness
4. Test the puzzle in the game

## Puzzle Design Guidelines

When creating new puzzles:

- Use simple arithmetic operations
- Ensure all division operations result in integers
- Avoid negative numbers in results (for easier gameplay)
- Keep numbers reasonably small (1-50 range)
- Test that the puzzle has exactly one solution
- Verify both horizontal and vertical equations are correct
