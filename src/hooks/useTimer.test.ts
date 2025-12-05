import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimer } from './useTimer';
import { useGameStore } from '../store/gameStore';
import fc from 'fast-check';

describe('useTimer', () => {
  beforeEach(() => {
    // Reset store state before each test
    useGameStore.setState({
      score: 0,
      timer: 30,
      highScore: 0,
      deathCount: 0,
      isPlaying: false,
      effectsEnabled: true,
      currentMode: 'menu',
    });
    
    // Use fake timers
    vi.useFakeTimers();
  });

  afterEach(() => {
    // Restore real timers
    vi.restoreAllMocks();
  });

  it('should not start countdown when isPlaying is false', () => {
    renderHook(() => useTimer());
    
    const initialTimer = useGameStore.getState().timer;
    
    // Advance time by 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    
    // Timer should not have changed
    expect(useGameStore.getState().timer).toBe(initialTimer);
  });

  it('should decrease timer by 1 second per second when playing', () => {
    // Set game to playing state
    useGameStore.setState({ isPlaying: true, timer: 30 });
    
    renderHook(() => useTimer());
    
    // Advance time by 1 second
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    
    expect(useGameStore.getState().timer).toBe(29);
    
    // Advance another second
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    
    expect(useGameStore.getState().timer).toBe(28);
  });

  it('should trigger game over when timer reaches 0', () => {
    // Set game to playing state with 2 seconds left
    useGameStore.setState({ isPlaying: true, timer: 2, score: 50 });
    
    renderHook(() => useTimer());
    
    // Advance time by 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    
    const state = useGameStore.getState();
    expect(state.timer).toBe(0);
    expect(state.isPlaying).toBe(false);
    expect(state.currentMode).toBe('gameover');
  });

  it('should clean up interval on unmount', () => {
    useGameStore.setState({ isPlaying: true, timer: 30 });
    
    const { unmount } = renderHook(() => useTimer());
    
    // Unmount the hook
    unmount();
    
    const timerBeforeAdvance = useGameStore.getState().timer;
    
    // Advance time after unmount
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    
    // Timer should not have changed after unmount
    expect(useGameStore.getState().timer).toBe(timerBeforeAdvance);
  });

  it('should not start interval if timer is already at 0', () => {
    useGameStore.setState({ isPlaying: true, timer: 0 });
    
    renderHook(() => useTimer());
    
    // Advance time
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    
    // Timer should remain at 0
    expect(useGameStore.getState().timer).toBe(0);
  });

  it('should restart countdown when isPlaying changes to true', () => {
    useGameStore.setState({ isPlaying: false, timer: 30 });
    
    const { rerender } = renderHook(() => useTimer());
    
    // Timer should not decrease
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(useGameStore.getState().timer).toBe(30);
    
    // Start playing
    act(() => {
      useGameStore.setState({ isPlaying: true });
    });
    
    rerender();
    
    // Now timer should decrease
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(useGameStore.getState().timer).toBe(29);
  });

  describe('Property-Based Tests', () => {
    /**
     * Feature: death-vs-math, Property 4: Timer countdown consistency
     * For any active game session, the timer must decrease by exactly 1 second
     * per elapsed second while the game is in progress.
     * Validates: Requirements 4.2
     */
    it('Property 4: Timer countdown consistency', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 5, max: 100 }), // Initial timer value (at least 5 to test multiple seconds)
          fc.integer({ min: 1, max: 10 }), // Number of seconds to advance
          (initialTimer, secondsToAdvance) => {
            // Reset store state before each property test iteration
            useGameStore.setState({
              score: 0,
              timer: initialTimer,
              highScore: 0,
              deathCount: 0,
              isPlaying: true, // Game must be playing for timer to count down
              effectsEnabled: true,
              currentMode: 'rapid',
            });
            
            // Use fake timers for this test
            vi.useFakeTimers();
            
            try {
              // Render the hook
              const { unmount } = renderHook(() => useTimer());
              
              // Advance time by the specified number of seconds
              act(() => {
                vi.advanceTimersByTime(secondsToAdvance * 1000);
              });
              
              const finalState = useGameStore.getState();
              
              // Property: Timer must decrease by exactly 1 second per elapsed second
              // If the timer would go below 0, it should be clamped to 0
              const expectedTimer = Math.max(0, initialTimer - secondsToAdvance);
              expect(finalState.timer).toBe(expectedTimer);
              
              // Additional property: If timer reaches 0, game should end
              if (initialTimer <= secondsToAdvance) {
                expect(finalState.timer).toBe(0);
                expect(finalState.isPlaying).toBe(false);
                expect(finalState.currentMode).toBe('gameover');
              } else {
                // If timer hasn't reached 0, game should still be playing
                expect(finalState.timer).toBe(initialTimer - secondsToAdvance);
              }
              
              // Clean up
              unmount();
            } finally {
              // Restore real timers after each iteration
              vi.restoreAllMocks();
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
