/**
 * Mathematical utility functions for Death vs Math game
 * Supports LCM, GCD, and prime factorization operations
 */

/**
 * Calculate the Greatest Common Divisor (GCD) of two numbers using Euclidean algorithm
 * @param a - First positive integer
 * @param b - Second positive integer
 * @returns The GCD of a and b
 */
export function getGCD(a: number, b: number): number {
  // Ensure we're working with positive integers
  a = Math.abs(Math.floor(a));
  b = Math.abs(Math.floor(b));
  
  // Euclidean algorithm
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  
  return a;
}

/**
 * Calculate the Least Common Multiple (LCM) of two numbers
 * @param a - First positive integer
 * @param b - Second positive integer
 * @returns The LCM of a and b
 */
export function getLCM(a: number, b: number): number {
  // Handle edge case where either number is 0
  if (a === 0 || b === 0) {
    return 0;
  }
  
  // LCM(a, b) = |a * b| / GCD(a, b)
  return Math.abs(Math.floor(a) * Math.floor(b)) / getGCD(a, b);
}

/**
 * Calculate the prime factorization of a number
 * @param n - Positive integer to factorize
 * @returns Array of prime factors (with repetition)
 */
export function getPrimeFactors(n: number): number[] {
  n = Math.floor(Math.abs(n));
  
  // Handle edge cases
  if (n <= 1) {
    return [];
  }
  
  const factors: number[] = [];
  
  // Check for factor of 2
  while (n % 2 === 0) {
    factors.push(2);
    n = n / 2;
  }
  
  // Check for odd factors from 3 onwards
  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    while (n % i === 0) {
      factors.push(i);
      n = n / i;
    }
  }
  
  // If n is still greater than 1, then it's a prime factor
  if (n > 1) {
    factors.push(n);
  }
  
  return factors;
}

/**
 * Parse and validate user input for prime factorization
 * Accepts space-separated numbers, sorts them, and validates they are positive integers
 * @param input - User input string (e.g., "2 3 5" or "5 2 3")
 * @returns Sorted array of numbers, or null if input is invalid
 */
export function parsePrimeInput(input: string): number[] | null {
  // Trim and split on whitespace
  const tokens = input.trim().split(/\s+/).filter(s => s.length > 0);
  
  // Handle empty input
  if (tokens.length === 0) {
    return null;
  }
  
  // Parse each token as a number
  const numbers = tokens.map(token => {
    const num = Number(token);
    return num;
  });
  
  // Validate all numbers are positive integers >= 2
  for (const num of numbers) {
    if (!Number.isInteger(num) || num < 2) {
      return null;
    }
  }
  
  // Sort numerically and return
  return numbers.sort((a, b) => a - b);
}
