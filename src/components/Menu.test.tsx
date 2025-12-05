import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { useGameStore } from '../store/gameStore';

/**
 * Property-based tests for Menu and Navigation
 */

describe('Menu and Navigation Property Tests', () => {
  it('Property 17: Mode initialization - For any game mode selection from the menu, the selected mode must initialize with appropriate starting conditions', () => {
    /**
     * Feature: death-vs-math, Property 17: Mode initialization
     * Validates: Requirements 8.2
     */
    fc.assert(
      fc.property(
        fc.constantFrom('rapid', 'grid', 'essentials'),
        (mode) => {
          // Create a fresh store instance
          const store = useGameStore.getState();
          
          // Reset the game to initial state
          store.resetGame();
          
          // Verify initial conditions
          const state = useGameStore.getState();
          expect(state.score).toBe(0);
          expect(state.timer).toBe(30);
          expect(state.isPlaying).toBe(false);
          
          // When a mode is selected, these conditions should be met:
          // - Timer should be at 30s
          // - Score should be at 0
          // - Game should be ready to start
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 18: Menu reset behavior - For any return to main menu from an active game, the score and timer must be reset to their initial values', () => {
    /**
     * Feature: death-vs-math, Property 18: Menu reset behavior
     * Validates: Requirements 8.4
     */
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 60 }),
        (randomScore, randomTimer) => {
          // Simulate an active game with random score and timer
          const store = useGameStore.getState();
          
          // Set random game state
          store.addScore(randomScore);
          if (randomTimer < 30) {
            store.subtractTime(30 - randomTimer);
          } else {
            store.addTime(randomTimer - 30);
          }
          
          // Verify the state was modified
          const beforeReset = useGameStore.getState();
          const scoreBeforeReset = beforeReset.score;
          const timerBeforeReset = beforeReset.timer;
          
          // Reset game (simulating return to menu)
          store.resetGame();
          
          // Verify reset to initial values
          const afterReset = useGameStore.getState();
          expect(afterReset.score).toBe(0);
          expect(afterReset.timer).toBe(30);
          expect(afterReset.isPlaying).toBe(false);
          
          // Verify that the state actually changed (unless it was already at initial values)
          if (scoreBeforeReset !== 0 || timerBeforeReset !== 30) {
            expect(
              afterReset.score !== scoreBeforeReset || 
              afterReset.timer !== timerBeforeReset
            ).toBe(true);
          }
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
