import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGameStore } from './gameStore';
import fc from 'fast-check';

describe('Game Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    const store = useGameStore.getState();
    store.resetGame();
    
    // Clear localStorage
    localStorage.clear();
  });

  describe('Initial State', () => {
    it('should initialize with correct default values', () => {
      const state = useGameStore.getState();
      expect(state.score).toBe(0);
      expect(state.timer).toBe(30);
      expect(state.isPlaying).toBe(false);
      expect(state.currentMode).toBe('menu');
      expect(state.effectsEnabled).toBe(true);
    });
  });

  describe('addScore', () => {
    it('should add points to score', () => {
      const store = useGameStore.getState();
      store.addScore(10);
      expect(useGameStore.getState().score).toBe(10);
      
      store.addScore(20);
      expect(useGameStore.getState().score).toBe(30);
    });
  });

  describe('addTime', () => {
    it('should add seconds to timer', () => {
      const store = useGameStore.getState();
      store.addTime(5);
      expect(useGameStore.getState().timer).toBe(35);
    });

    it('should clamp timer to MAX_TIME (300)', () => {
      const store = useGameStore.getState();
      store.addTime(500);
      expect(useGameStore.getState().timer).toBe(300);
    });
  });

  describe('subtractTime', () => {
    it('should subtract seconds from timer', () => {
      const store = useGameStore.getState();
      store.subtractTime(10);
      expect(useGameStore.getState().timer).toBe(20);
    });

    it('should clamp timer to 0 and trigger game over', () => {
      const store = useGameStore.getState();
      store.subtractTime(50);
      
      const state = useGameStore.getState();
      expect(state.timer).toBe(0);
      expect(state.isPlaying).toBe(false);
      expect(state.currentMode).toBe('gameover');
    });

    it('should increment death count when timer reaches 0', () => {
      const store = useGameStore.getState();
      const initialDeathCount = store.deathCount;
      
      store.subtractTime(50);
      
      expect(useGameStore.getState().deathCount).toBe(initialDeathCount + 1);
    });
  });

  describe('endGame', () => {
    it('should end the game and update state', () => {
      const store = useGameStore.getState();
      store.addScore(50);
      store.endGame();
      
      const state = useGameStore.getState();
      expect(state.isPlaying).toBe(false);
      expect(state.currentMode).toBe('gameover');
    });

    it('should update high score if current score is higher', () => {
      const store = useGameStore.getState();
      store.addScore(100);
      store.endGame();
      
      expect(useGameStore.getState().highScore).toBe(100);
    });

    it('should increment death count', () => {
      const store = useGameStore.getState();
      const initialDeathCount = store.deathCount;
      
      store.endGame();
      
      expect(useGameStore.getState().deathCount).toBe(initialDeathCount + 1);
    });
  });

  describe('resetGame', () => {
    it('should reset score and timer to initial values', () => {
      const store = useGameStore.getState();
      store.addScore(50);
      store.addTime(20);
      store.resetGame();
      
      const state = useGameStore.getState();
      expect(state.score).toBe(0);
      expect(state.timer).toBe(30);
      expect(state.isPlaying).toBe(false);
      expect(state.currentMode).toBe('menu');
    });

    it('should preserve high score and death count', () => {
      const store = useGameStore.getState();
      store.addScore(100);
      store.endGame();
      
      const highScore = useGameStore.getState().highScore;
      const deathCount = useGameStore.getState().deathCount;
      
      store.resetGame();
      
      expect(useGameStore.getState().highScore).toBe(highScore);
      expect(useGameStore.getState().deathCount).toBe(deathCount);
    });
  });

  describe('toggleEffects', () => {
    it('should toggle effects enabled state', () => {
      const store = useGameStore.getState();
      const initialEffects = store.effectsEnabled;
      
      store.toggleEffects();
      expect(useGameStore.getState().effectsEnabled).toBe(!initialEffects);
      
      store.toggleEffects();
      expect(useGameStore.getState().effectsEnabled).toBe(initialEffects);
    });
  });

  describe('setMode', () => {
    it('should set current mode', () => {
      const store = useGameStore.getState();
      store.setMode('rapid');
      
      const state = useGameStore.getState();
      expect(state.currentMode).toBe('rapid');
      expect(state.isPlaying).toBe(true);
    });

    it('should set isPlaying to false for menu and gameover modes', () => {
      const store = useGameStore.getState();
      
      store.setMode('menu');
      expect(useGameStore.getState().isPlaying).toBe(false);
      
      store.setMode('gameover');
      expect(useGameStore.getState().isPlaying).toBe(false);
    });

    it('should set isPlaying to true for game modes', () => {
      const store = useGameStore.getState();
      
      store.setMode('rapid');
      expect(useGameStore.getState().isPlaying).toBe(true);
      
      store.setMode('grid');
      expect(useGameStore.getState().isPlaying).toBe(true);
      
      store.setMode('essentials');
      expect(useGameStore.getState().isPlaying).toBe(true);
    });
  });

  describe('localStorage integration', () => {
    it('should persist high score to localStorage', () => {
      const store = useGameStore.getState();
      store.addScore(150);
      store.endGame();
      
      const stored = localStorage.getItem('death-vs-math-data');
      expect(stored).toBeTruthy();
      
      const data = JSON.parse(stored!);
      expect(data.highScore).toBe(150);
    });

    it('should persist death count to localStorage', () => {
      const store = useGameStore.getState();
      store.endGame();
      
      const stored = localStorage.getItem('death-vs-math-data');
      const data = JSON.parse(stored!);
      expect(data.deathCount).toBeGreaterThan(0);
    });

    it('should persist effects preference to localStorage', () => {
      const store = useGameStore.getState();
      store.toggleEffects();
      
      const stored = localStorage.getItem('death-vs-math-data');
      const data = JSON.parse(stored!);
      expect(data.effectsEnabled).toBe(false);
    });

    it('should handle localStorage unavailability gracefully', () => {
      // Mock localStorage to throw error
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('localStorage unavailable');
      });
      
      const store = useGameStore.getState();
      
      // Should not throw error
      expect(() => store.toggleEffects()).not.toThrow();
      
      // Restore original
      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * Feature: death-vs-math, Property 5: Timer non-negativity
     * For any timer modification operation that would result in a negative value,
     * the timer must be clamped to 0 and the game over state must be triggered immediately.
     * Validates: Requirements 4.5
     */
    it('Property 5: Timer non-negativity', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }), // Initial timer value
          fc.integer({ min: 1, max: 200 }), // Amount to subtract (potentially larger than timer)
          (initialTimer, subtractAmount) => {
            // Reset store and set initial timer
            const store = useGameStore.getState();
            store.resetGame();
            
            // Set up initial timer value by adding to the default 30
            const timerDiff = initialTimer - 30;
            if (timerDiff > 0) {
              store.addTime(timerDiff);
            } else if (timerDiff < 0) {
              store.subtractTime(-timerDiff);
            }
            
            // Verify initial state
            const initialState = useGameStore.getState();
            expect(initialState.timer).toBe(initialTimer);
            
            // Subtract time (potentially more than available)
            store.subtractTime(subtractAmount);
            
            const finalState = useGameStore.getState();
            
            // Property 1: Timer must never be negative
            expect(finalState.timer).toBeGreaterThanOrEqual(0);
            
            // Property 2: If subtraction would result in negative, timer must be exactly 0
            if (subtractAmount >= initialTimer) {
              expect(finalState.timer).toBe(0);
              
              // Property 3: Game over state must be triggered when timer reaches 0
              expect(finalState.isPlaying).toBe(false);
              expect(finalState.currentMode).toBe('gameover');
            } else {
              // If subtraction doesn't exhaust timer, it should be reduced correctly
              expect(finalState.timer).toBe(initialTimer - subtractAmount);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 14: High score persistence
     * For any game ending where the final score exceeds the stored high score,
     * the new high score must be saved to localStorage and must be retrievable on the next game session.
     * Validates: Requirements 7.1, 7.3
     */
    it('Property 14: High score persistence', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1000 }), // Initial high score
          fc.integer({ min: 0, max: 1000 }), // Current game score
          (initialHighScore, currentScore) => {
            // Clear localStorage completely to start fresh
            localStorage.clear();
            
            // Set initial persisted data
            localStorage.setItem('death-vs-math-data', JSON.stringify({
              highScore: initialHighScore,
              deathCount: 0,
              effectsEnabled: true
            }));
            
            // Manually reset the store state to match localStorage
            // Since the store is a singleton, we need to directly set the state
            useGameStore.setState({
              score: 0,
              timer: 30,
              highScore: initialHighScore,
              deathCount: 0,
              isPlaying: false,
              effectsEnabled: true,
              currentMode: 'menu'
            });
            
            const store = useGameStore.getState();
            
            // Play a new game with currentScore
            store.addScore(currentScore);
            store.endGame();
            
            // Expected high score is the maximum of the two
            const expectedHighScore = Math.max(initialHighScore, currentScore);
            
            // Property 1: High score in state should be the maximum
            const stateAfterGame = useGameStore.getState();
            expect(stateAfterGame.highScore).toBe(expectedHighScore);
            
            // Property 2: High score must be persisted to localStorage
            const stored = localStorage.getItem('death-vs-math-data');
            expect(stored).toBeTruthy();
            
            const data = JSON.parse(stored!);
            expect(data.highScore).toBe(expectedHighScore);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 15: Death count increment
     * For any game ending, the death count must increase by exactly 1
     * and the updated value must persist in localStorage.
     * Validates: Requirements 7.2
     */
    it('Property 15: Death count increment', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 50 }), // Number of games to play
          (numGames) => {
            // Clear localStorage completely to start fresh
            localStorage.clear();
            
            // Initialize with clean state
            localStorage.setItem('death-vs-math-data', JSON.stringify({
              highScore: 0,
              deathCount: 0,
              effectsEnabled: true
            }));
            
            // Manually reset the store state to match localStorage
            useGameStore.setState({
              score: 0,
              timer: 30,
              highScore: 0,
              deathCount: 0,
              isPlaying: false,
              effectsEnabled: true,
              currentMode: 'menu'
            });
            
            const store = useGameStore.getState();
            const initialDeathCount = 0;
            
            // Play multiple games
            for (let i = 0; i < numGames; i++) {
              store.addScore(Math.floor(Math.random() * 100));
              store.endGame();
              store.resetGame();
            }
            
            const finalState = useGameStore.getState();
            
            // Property 1: Death count must increment by exactly 1 per game
            expect(finalState.deathCount).toBe(initialDeathCount + numGames);
            
            // Property 2: Death count must be persisted to localStorage
            if (numGames > 0) {
              const stored = localStorage.getItem('death-vs-math-data');
              expect(stored).toBeTruthy();
              
              const data = JSON.parse(stored!);
              expect(data.deathCount).toBe(initialDeathCount + numGames);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 16: Accessibility preference persistence
     * For any change to the accessibility mode toggle, the preference must be saved
     * to localStorage and must be restored when the application reloads.
     * Validates: Requirements 9.5
     */
    it('Property 16: Accessibility preference persistence', () => {
      fc.assert(
        fc.property(
          fc.array(fc.boolean(), { minLength: 1, maxLength: 10 }), // Sequence of toggle operations
          (toggleSequence) => {
            // Clear localStorage completely to start fresh
            localStorage.clear();
            
            // Initialize with clean state
            localStorage.setItem('death-vs-math-data', JSON.stringify({
              highScore: 0,
              deathCount: 0,
              effectsEnabled: true
            }));
            
            // Manually reset the store state to match localStorage
            useGameStore.setState({
              score: 0,
              timer: 30,
              highScore: 0,
              deathCount: 0,
              isPlaying: false,
              effectsEnabled: true,
              currentMode: 'menu'
            });
            
            const store = useGameStore.getState();
            
            // Initial state should have effects enabled
            let expectedEffectsEnabled = true;
            
            // Apply each toggle operation
            for (const shouldToggle of toggleSequence) {
              if (shouldToggle) {
                store.toggleEffects();
                expectedEffectsEnabled = !expectedEffectsEnabled;
                
                // Property 1: State should reflect the toggle
                const currentState = useGameStore.getState();
                expect(currentState.effectsEnabled).toBe(expectedEffectsEnabled);
                
                // Property 2: Preference must be persisted to localStorage
                const stored = localStorage.getItem('death-vs-math-data');
                expect(stored).toBeTruthy();
                
                const data = JSON.parse(stored!);
                expect(data.effectsEnabled).toBe(expectedEffectsEnabled);
              }
            }
            
            // Property 3: Final state matches what's in localStorage
            const finalStored = localStorage.getItem('death-vs-math-data');
            if (finalStored) {
              const finalData = JSON.parse(finalStored);
              const finalState = useGameStore.getState();
              
              expect(finalState.effectsEnabled).toBe(finalData.effectsEnabled);
              expect(finalData.effectsEnabled).toBe(expectedEffectsEnabled);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 2: Correct answer rewards
     * For any correct answer submission in any game mode, the score must increase
     * by the mode-specific point value and the timer must increase by the
     * mode-specific time bonus.
     * Validates: Requirements 1.2, 3.4
     */
    it('Property 2: Correct answer rewards', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // Initial score
          fc.integer({ min: 10, max: 100 }), // Initial timer
          fc.constantFrom('rapid', 'essentials'), // Game mode
          fc.integer({ min: 1, max: 10 }), // Number of correct answers
          (initialScore, initialTimer, gameMode, numCorrectAnswers) => {
            // Clear localStorage and reset store
            localStorage.clear();
            useGameStore.setState({
              score: initialScore,
              timer: initialTimer,
              highScore: 0,
              deathCount: 0,
              isPlaying: true,
              effectsEnabled: true,
              currentMode: gameMode as 'rapid' | 'essentials'
            });
            
            const store = useGameStore.getState();
            
            // Define mode-specific rewards
            // Requirement 1.2: Rapid Fire gives +10 points, +5 seconds
            // Requirement 3.4: Essentials gives +20 points, +8 seconds
            const rewards = {
              rapid: { points: 10, seconds: 5 },
              essentials: { points: 20, seconds: 8 }
            };
            
            const reward = rewards[gameMode];
            
            // Track expected values
            let expectedScore = initialScore;
            let expectedTimer = initialTimer;
            
            // Simulate correct answers
            for (let i = 0; i < numCorrectAnswers; i++) {
              const scoreBefore = useGameStore.getState().score;
              const timerBefore = useGameStore.getState().timer;
              
              // Submit correct answer (simulate by calling store actions)
              store.addScore(reward.points);
              store.addTime(reward.seconds);
              
              // Update expected values
              expectedScore += reward.points;
              expectedTimer = Math.min(expectedTimer + reward.seconds, 300); // Clamped to MAX_TIME
              
              const scoreAfter = useGameStore.getState().score;
              const timerAfter = useGameStore.getState().timer;
              
              // Property 1: Score must increase by exactly the mode-specific point value
              expect(scoreAfter).toBe(scoreBefore + reward.points);
              
              // Property 2: Timer must increase by the mode-specific time bonus (clamped to MAX_TIME)
              const expectedTimerAfter = Math.min(timerBefore + reward.seconds, 300);
              expect(timerAfter).toBe(expectedTimerAfter);
            }
            
            // Property 3: Final score must equal initial score plus all rewards
            const finalState = useGameStore.getState();
            expect(finalState.score).toBe(expectedScore);
            
            // Property 4: Final timer must equal initial timer plus all time bonuses (clamped)
            expect(finalState.timer).toBe(expectedTimer);
            
            // Property 5: Score increases must be cumulative
            expect(finalState.score).toBe(initialScore + (reward.points * numCorrectAnswers));
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 3: Incorrect answer penalties
     * For any incorrect answer submission in any game mode, the timer must decrease
     * by the mode-specific penalty value and the score must remain unchanged.
     * Validates: Requirements 1.3, 3.5
     */
    it('Property 3: Incorrect answer penalties', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // Initial score
          fc.integer({ min: 20, max: 100 }), // Initial timer (high enough to not trigger game over)
          fc.constantFrom('rapid', 'essentials'), // Game mode
          fc.integer({ min: 1, max: 5 }), // Number of incorrect answers
          (initialScore, initialTimer, gameMode, numIncorrectAnswers) => {
            // Clear localStorage and reset store
            localStorage.clear();
            useGameStore.setState({
              score: initialScore,
              timer: initialTimer,
              highScore: 0,
              deathCount: 0,
              isPlaying: true,
              effectsEnabled: true,
              currentMode: gameMode as 'rapid' | 'essentials'
            });
            
            const store = useGameStore.getState();
            
            // Define mode-specific penalties
            // Requirement 1.3: Rapid Fire subtracts 10 seconds
            // Requirement 3.5: Essentials subtracts 15 seconds
            const penalties = {
              rapid: { seconds: 10 },
              essentials: { seconds: 15 }
            };
            
            const penalty = penalties[gameMode];
            
            // Track expected values
            let expectedTimer = initialTimer;
            
            // Simulate incorrect answers
            for (let i = 0; i < numIncorrectAnswers; i++) {
              const scoreBefore = useGameStore.getState().score;
              const timerBefore = useGameStore.getState().timer;
              
              // Only continue if we have enough timer to not trigger game over
              if (timerBefore <= penalty.seconds) {
                break;
              }
              
              // Submit incorrect answer (simulate by calling store actions)
              store.subtractTime(penalty.seconds);
              
              // Update expected timer
              expectedTimer = Math.max(expectedTimer - penalty.seconds, 0);
              
              const scoreAfter = useGameStore.getState().score;
              const timerAfter = useGameStore.getState().timer;
              
              // Property 1: Score must remain unchanged on incorrect answer
              expect(scoreAfter).toBe(scoreBefore);
              
              // Property 2: Timer must decrease by exactly the mode-specific penalty value
              const expectedTimerAfter = Math.max(timerBefore - penalty.seconds, 0);
              expect(timerAfter).toBe(expectedTimerAfter);
            }
            
            // Property 3: Final score must equal initial score (no change)
            const finalState = useGameStore.getState();
            expect(finalState.score).toBe(initialScore);
            
            // Property 4: Timer penalties must be cumulative (unless game over triggered)
            if (finalState.isPlaying) {
              // Game is still playing, so timer should have decreased
              expect(finalState.timer).toBeLessThanOrEqual(initialTimer);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
