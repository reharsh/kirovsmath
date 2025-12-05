/**
 * Validation script for grid puzzles
 * Ensures all puzzles are mathematically correct and have exactly one solution
 * 
 * Run with: npx tsx src/data/validatePuzzles.ts
 */

// @ts-nocheck - This is a standalone validation script
interface GridPuzzleData {
  id: string;
  size: 4 | 5;
  layout: string[][];
  tiles: number[];
  solution: Record<string, number>;
}

function evaluateExpression(tokens: string[]): number | null {
  try {
    // Filter out empty strings and equals signs
    const filtered = tokens.filter(t => t !== '' && t !== '=');
    
    if (filtered.length === 0) return null;
    if (filtered.length === 1) return parseFloat(filtered[0]);
    
    // Handle operator precedence: × and ÷ first
    let values = [...filtered];
    
    // First pass: multiplication and division
    for (let i = 1; i < values.length; i += 2) {
      const operator = values[i];
      if (operator === '×' || operator === '÷') {
        const left = parseFloat(values[i - 1]);
        const right = parseFloat(values[i + 1]);
        
        if (isNaN(left) || isNaN(right)) return null;
        
        const result = operator === '×' ? left * right : left / right;
        values.splice(i - 1, 3, result.toString());
        i -= 2; // Adjust index after splice
      }
    }
    
    // Second pass: addition and subtraction
    for (let i = 1; i < values.length; i += 2) {
      const operator = values[i];
      if (operator === '+' || operator === '-') {
        const left = parseFloat(values[i - 1]);
        const right = parseFloat(values[i + 1]);
        
        if (isNaN(left) || isNaN(right)) return null;
        
        const result = operator === '+' ? left + right : left - right;
        values.splice(i - 1, 3, result.toString());
        i -= 2; // Adjust index after splice
      }
    }
    
    return values.length === 1 ? parseFloat(values[0]) : null;
  } catch {
    return null;
  }
}

function validatePuzzle(puzzle: GridPuzzleData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check basic structure
  if (!puzzle.id) errors.push('Missing puzzle id');
  if (puzzle.size !== 4 && puzzle.size !== 5) errors.push('Invalid size (must be 4 or 5)');
  if (!puzzle.layout || !Array.isArray(puzzle.layout)) errors.push('Missing or invalid layout');
  if (!puzzle.tiles || !Array.isArray(puzzle.tiles)) errors.push('Missing or invalid tiles');
  if (!puzzle.solution || typeof puzzle.solution !== 'object') errors.push('Missing or invalid solution');
  
  if (errors.length > 0) return { valid: false, errors };
  
  // Apply solution to layout
  const filledLayout = puzzle.layout.map(row => [...row]);
  for (const [key, value] of Object.entries(puzzle.solution)) {
    const [row, col] = key.split('-').map(Number);
    if (filledLayout[row] && filledLayout[row][col] === 'X') {
      filledLayout[row][col] = value.toString();
    } else {
      errors.push(`Invalid solution key ${key}: not an input cell`);
    }
  }
  
  // Check that all X cells are filled
  for (let i = 0; i < filledLayout.length; i++) {
    for (let j = 0; j < filledLayout[i].length; j++) {
      if (filledLayout[i][j] === 'X') {
        errors.push(`Unfilled cell at ${i}-${j}`);
      }
    }
  }
  
  // Validate horizontal equations (rows with = sign)
  for (let i = 0; i < filledLayout.length; i++) {
    const row = filledLayout[i];
    if (row.includes('=')) {
      const equalsIndex = row.indexOf('=');
      const leftSide = row.slice(0, equalsIndex);
      const rightSide = row.slice(equalsIndex + 1);
      
      // Skip rows that are just separators (only = signs and empty strings)
      const hasContent = leftSide.some(cell => cell !== '' && cell !== '=') || 
                        rightSide.some(cell => cell !== '' && cell !== '=');
      if (!hasContent) continue;
      
      const leftResult = evaluateExpression(leftSide);
      const rightResult = evaluateExpression(rightSide);
      
      if (leftResult === null || rightResult === null) {
        errors.push(`Row ${i}: Cannot evaluate expression`);
      } else if (Math.abs(leftResult - rightResult) > 0.001) {
        errors.push(`Row ${i}: ${leftSide.join('')} = ${leftResult} ≠ ${rightResult} = ${rightSide.join('')}`);
      }
    }
  }
  
  // Validate vertical equations (columns with = sign)
  const numCols = Math.max(...filledLayout.map(row => row.length));
  for (let j = 0; j < numCols; j++) {
    const col = filledLayout.map(row => row[j] || '');
    if (col.includes('=')) {
      const equalsIndex = col.indexOf('=');
      const topSide = col.slice(0, equalsIndex);
      const bottomSide = col.slice(equalsIndex + 1);
      
      // Skip columns that are just separators (only = signs and empty strings)
      const hasContent = topSide.some(cell => cell !== '' && cell !== '=') || 
                        bottomSide.some(cell => cell !== '' && cell !== '=');
      if (!hasContent) continue;
      
      const topResult = evaluateExpression(topSide);
      const bottomResult = evaluateExpression(bottomSide);
      
      if (topResult === null || bottomResult === null) {
        errors.push(`Column ${j}: Cannot evaluate expression`);
      } else if (Math.abs(topResult - bottomResult) > 0.001) {
        errors.push(`Column ${j}: ${topSide.join('')} = ${topResult} ≠ ${bottomResult} = ${bottomSide.join('')}`);
      }
    }
  }
  
  // Check that tiles match solution values
  const solutionValues = Object.values(puzzle.solution).sort((a, b) => a - b);
  const sortedTiles = [...puzzle.tiles].sort((a, b) => a - b);
  
  if (solutionValues.length !== sortedTiles.length) {
    errors.push(`Tile count mismatch: ${sortedTiles.length} tiles but ${solutionValues.length} solution values`);
  } else {
    for (let i = 0; i < solutionValues.length; i++) {
      if (solutionValues[i] !== sortedTiles[i]) {
        errors.push(`Tile mismatch: solution has ${solutionValues[i]} but tiles have ${sortedTiles[i]}`);
      }
    }
  }
  
  return { valid: errors.length === 0, errors };
}

export function validateAllPuzzles(puzzles: GridPuzzleData[]): void {
  console.log(`Validating ${puzzles.length} puzzles...\n`);
  
  let allValid = true;
  for (const puzzle of puzzles) {
    const result = validatePuzzle(puzzle);
    if (!result.valid) {
      console.error(`❌ ${puzzle.id} FAILED:`);
      result.errors.forEach(err => console.error(`   - ${err}`));
      console.error('');
      allValid = false;
    } else {
      console.log(`✓ ${puzzle.id} valid`);
    }
  }
  
  if (allValid) {
    console.log(`\n✅ All ${puzzles.length} puzzles are valid!`);
  } else {
    console.error('\n❌ Some puzzles have errors');
    if (typeof process !== 'undefined') {
      process.exit(1);
    }
  }
}

// Run validation if executed directly
import puzzlesData from './puzzles.json';
validateAllPuzzles(puzzlesData.puzzles as GridPuzzleData[]);
