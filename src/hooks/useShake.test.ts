import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useShake } from './useShake';
import { useGameStore } from '../store/gameStore';
import fc from 'fast-check';

describe('useShake Hook', () => {
  beforeEach(() => {
    // Reset store state before each test
    const store = useGameStore.getState();
    store.resetGame();
    
    // Clear localStorage
    localStorage.clear();
    
    // Reset to default state with effects enabled
    useGameStore.setState({
      score: 0,
      timer: 30,
      highScore: 0,
      deathCount: 0,
      isPlaying: false,
      effectsEnabled: true,
      currentMode: 'menu'
    });
    
    // Clear all timers
    vi.clearAllTimers();
  });

  describe('Basic Functionality', () => {
    it('should return trigger function and shakeClass', () => {
      const { result } = renderHook(() => useShake());
      
      expect(result.current.trigger).toBeInstanceOf(Function);
      expect(result.current.shakeClass).toBe('');
    });

    it('should apply shake class when triggered with effects enabled', () => {
      vi.useFakeTimers();
      const { result } = renderHook(() => useShake());
      
      act(() => {
        result.current.trigger();
      });
      
      expect(result.current.shakeClass).toBe('animate-shake');
      
      // After 300ms, shake should stop
      act(() => {
        vi.advanceTimersByTime(300);
      });
      
      expect(result.current.shakeClass).toBe('');
      
      vi.useRealTimers();
    });

    it('should not apply shake class when triggered with effects disabled', () => {
      vi.useFakeTimers();
      
      // Disable effects
      useGameStore.setState({ effectsEnabled: false });
      
      const { result } = renderHook(() => useShake());
      
      act(() => {
        result.current.trigger();
      });
      
      // Shake class should remain empty
      expect(result.current.shakeClass).toBe('');
      
      // Even after 300ms, it should still be empty
      act(() => {
        vi.advanceTimersByTime(300);
      });
      
      expect(result.current.shakeClass).toBe('');
      
      vi.useRealTimers();
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * Feature: death-vs-math, Property 13: Accessibility mode effect suppression
     * For any visual effect trigger (shake, flash, filter) when accessibility mode is enabled,
     * the effect must not be applied or rendered.
     * Validates: Requirements 6.5, 9.3, 9.4
     */
    it('Property 13: Accessibility mode effect suppression', () => {
      vi.useFakeTimers();
      
      fc.assert(
        fc.property(
          fc.boolean(), // effectsEnabled state
          fc.integer({ min: 1, max: 10 }), // Number of trigger attempts
          (effectsEnabled, numTriggers) => {
            // Set the effects enabled state
            useGameStore.setState({ effectsEnabled });
            
            // Render the hook
            const { result } = renderHook(() => useShake());
            
            // Trigger the shake effect multiple times
            for (let i = 0; i < numTriggers; i++) {
              act(() => {
                result.current.trigger();
              });
              
              // Property 1: When effects are disabled, shake class must never be applied
              if (!effectsEnabled) {
                expect(result.current.shakeClass).toBe('');
              } else {
                // When effects are enabled, shake class should be applied
                expect(result.current.shakeClass).toBe('animate-shake');
              }
              
              // Advance time to complete the shake animation
              act(() => {
                vi.advanceTimersByTime(300);
              });
              
              // Property 2: After animation completes, shake class should be removed
              expect(result.current.shakeClass).toBe('');
            }
            
            // Property 3: Final state should always have no shake class
            expect(result.current.shakeClass).toBe('');
          }
        ),
        { numRuns: 100 }
      );
      
      vi.useRealTimers();
    });

    it('Property 13: Effect suppression with state changes', () => {
      vi.useFakeTimers();
      
      fc.assert(
        fc.property(
          fc.array(fc.boolean(), { minLength: 1, maxLength: 10 }), // Sequence of effectsEnabled states
          (effectsSequence) => {
            // Start with effects enabled
            useGameStore.setState({ effectsEnabled: true });
            
            const { result, rerender } = renderHook(() => useShake());
            
            for (const effectsEnabled of effectsSequence) {
              // Change the effects enabled state
              act(() => {
                useGameStore.setState({ effectsEnabled });
              });
              
              // Re-render to pick up the new state
              rerender();
              
              // Trigger the shake effect
              act(() => {
                result.current.trigger();
              });
              
              // Property: Shake class should only be applied when effects are enabled
              if (effectsEnabled) {
                expect(result.current.shakeClass).toBe('animate-shake');
              } else {
                expect(result.current.shakeClass).toBe('');
              }
              
              // Complete the animation
              act(() => {
                vi.advanceTimersByTime(300);
              });
              
              // After animation, shake class should always be empty
              expect(result.current.shakeClass).toBe('');
            }
          }
        ),
        { numRuns: 100 }
      );
      
      vi.useRealTimers();
    });

    it('Property 13: Multiple simultaneous triggers with effects disabled', () => {
      vi.useFakeTimers();
      
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 20 }), // Number of simultaneous triggers
          (numSimultaneousTriggers) => {
            // Disable effects
            useGameStore.setState({ effectsEnabled: false });
            
            const { result } = renderHook(() => useShake());
            
            // Trigger multiple times without waiting
            for (let i = 0; i < numSimultaneousTriggers; i++) {
              act(() => {
                result.current.trigger();
              });
              
              // Property: Shake class must never be applied when effects are disabled
              expect(result.current.shakeClass).toBe('');
            }
            
            // Advance time past all potential animations
            act(() => {
              vi.advanceTimersByTime(300 * numSimultaneousTriggers);
            });
            
            // Property: Shake class must still be empty
            expect(result.current.shakeClass).toBe('');
          }
        ),
        { numRuns: 100 }
      );
      
      vi.useRealTimers();
    });
  });
});
