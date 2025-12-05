/**
 * Grid validation utilities for mathematical equation validation
 */

/**
 * Evaluates a mathematical expression with operator precedence
 * @param tokens Array of tokens (numbers and operators)
 * @returns The result of the expression, or null if invalid
 */
export function evaluateExpression(tokens: string[]): number | null {
  try {
    const filtered = tokens.filter(t => t !== '' && t !== '=');
    
    if (filtered.length === 0) return null;
    if (filtered.length === 1) {
      const num = parseFloat(filtered[0]);
      return isNaN(num) ? null : num;
    }
    
    // Check if expression is complete (no X)
    if (filtered.some(t => t === 'X')) return null;
    
    let values = [...filtered];
    
    // First pass: multiplication and division
    for (let i = 1; i < values.length; i += 2) {
      const operator = values[i];
      if (operator === '×' || operator === '÷') {
        const left = parseFloat(values[i - 1]);
        const right = parseFloat(values[i + 1]);
        
        if (isNaN(left) || isNaN(right)) return null;
        if (operator === '÷' && right === 0) return null; // Division by zero
        
        const result = operator === '×' ? left * right : left / right;
        values.splice(i - 1, 3, result.toString());
        i -= 2;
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
        i -= 2;
      }
    }
    
    return values.length === 1 ? parseFloat(values[0]) : null;
  } catch {
    return null;
  }
}

/**
 * Validates a single row equation
 * @param row Array of cell values
 * @returns true if the equation is valid, false otherwise
 */
export function validateRow(row: string[]): boolean {
  if (!row.includes('=')) return true;
  
  const equalsIndex = row.indexOf('=');
  const leftSide = row.slice(0, equalsIndex);
  const rightSide = row.slice(equalsIndex + 1);
  
  const leftResult = evaluateExpression(leftSide);
  const rightResult = evaluateExpression(rightSide);
  
  if (leftResult === null || rightResult === null) return true; // Incomplete
  
  return Math.abs(leftResult - rightResult) < 0.001;
}

/**
 * Validates a single column equation
 * @param col Array of cell values
 * @returns true if the equation is valid, false otherwise
 */
export function validateColumn(col: string[]): boolean {
  if (!col.includes('=')) return true;
  
  const equalsIndex = col.indexOf('=');
  const topSide = col.slice(0, equalsIndex);
  const bottomSide = col.slice(equalsIndex + 1);
  
  const topResult = evaluateExpression(topSide);
  const bottomResult = evaluateExpression(bottomSide);
  
  if (topResult === null || bottomResult === null) return true; // Incomplete
  
  return Math.abs(topResult - bottomResult) < 0.001;
}

/**
 * Validates the entire grid and returns invalid cell positions
 * @param grid 2D array of cell values
 * @param originalLayout Original puzzle layout to identify input cells
 * @returns Set of invalid cell positions in "row-col" format
 */
export function validateGrid(grid: string[][], originalLayout: string[][]): Set<string> {
  const invalid = new Set<string>();
  
  // Validate rows
  for (let i = 0; i < grid.length; i++) {
    const row = grid[i];
    if (!validateRow(row)) {
      // Mark all input cells in this row as invalid
      for (let j = 0; j < row.length; j++) {
        if (originalLayout[i][j] === 'X') {
          invalid.add(`${i}-${j}`);
        }
      }
    }
  }
  
  // Validate columns
  const numCols = Math.max(...grid.map(row => row.length));
  for (let j = 0; j < numCols; j++) {
    const col = grid.map(row => row[j] || '');
    if (!validateColumn(col)) {
      // Mark all input cells in this column as invalid
      for (let i = 0; i < col.length; i++) {
        if (originalLayout[i][j] === 'X') {
          invalid.add(`${i}-${j}`);
        }
      }
    }
  }
  
  return invalid;
}

/**
 * Checks if the grid is complete (all X cells filled)
 * @param grid 2D array of cell values
 * @returns true if complete, false otherwise
 */
export function isGridComplete(grid: string[][]): boolean {
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === 'X') return false;
    }
  }
  return true;
}

/**
 * Verifies the grid solution matches the expected solution
 * @param grid 2D array of cell values
 * @param solution Map of "row-col" to expected values
 * @returns true if solution matches, false otherwise
 */
export function verifySolution(grid: string[][], solution: Record<string, number>): boolean {
  for (const [key, value] of Object.entries(solution)) {
    const [row, col] = key.split('-').map(Number);
    if (grid[row][col] !== value.toString()) {
      return false;
    }
  }
  return true;
}
