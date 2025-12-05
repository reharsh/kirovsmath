import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import fc from 'fast-check';
import { ReaperAvatar } from './ReaperAvatar';
import { useGameStore } from '../store/gameStore';

describe('ReaperAvatar', () => {
  beforeEach(() => {
    // Reset the game store before each test
    const store = useGameStore.getState();
    store.resetGame();
    // Ensure effects are enabled for testing
    if (!store.effectsEnabled) {
      store.toggleEffects();
    }
  });

  describe('Property-Based Tests', () => {
    /**
     * Feature: death-vs-math, Property 11: Avatar mood mapping
     * For any score value, the Death Avatar mood must be 'neutral' for scores 0-10,
     * 'annoyed' for scores 11-20, and 'furious' for scores above 20.
     * Validates: Requirements 5.1, 5.2, 5.3
     */
    it('Property 11: Avatar mood mapping', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }), // Score value
          (score) => {
            // Render the component with the given score
            const { container } = render(<ReaperAvatar score={score} shouldShake={false} />);
            
            // Get the SVG element's aria-label to determine the mood
            const svg = container.querySelector('svg');
            expect(svg).toBeTruthy();
            
            const ariaLabel = svg?.getAttribute('aria-label');
            expect(ariaLabel).toBeTruthy();
            
            // Determine expected mood based on score
            let expectedMood: string;
            if (score >= 21) {
              expectedMood = 'furious';
            } else if (score >= 11) {
              expectedMood = 'annoyed';
            } else {
              expectedMood = 'neutral';
            }
            
            // Property: The aria-label should contain the expected mood
            expect(ariaLabel).toContain(expectedMood);
            
            // Additional verification: Check that the correct mood is rendered
            // by verifying the aria-label matches exactly
            expect(ariaLabel).toBe(`Death avatar in ${expectedMood} mood`);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: death-vs-math, Property 12: Correct answer shake trigger
     * For any correct answer submission, a shake animation must be triggered on both
     * the Death Avatar and the screen (unless accessibility mode is enabled).
     * Validates: Requirements 5.4, 6.3
     */
    it('Property 12: Correct answer shake trigger', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 0, max: 100 }), // Score value
          fc.boolean(), // shouldShake value (simulates correct answer)
          fc.boolean(), // effectsEnabled value
          async (score, shouldShake, effectsEnabled) => {
            // Set the effects enabled state
            const store = useGameStore.getState();
            if (store.effectsEnabled !== effectsEnabled) {
              store.toggleEffects();
            }

            // Render the component
            const { container, rerender } = render(
              <ReaperAvatar score={score} shouldShake={false} />
            );

            // Get the outer div
            const outerDiv = container.firstChild as HTMLElement;
            expect(outerDiv).toBeTruthy();
            expect(outerDiv.className).toContain('relative');

            // Trigger shake by changing shouldShake to true
            if (shouldShake) {
              rerender(<ReaperAvatar score={score} shouldShake={true} />);

              // Wait for useEffect to execute
              await new Promise<void>((resolve) => {
                setTimeout(() => {
                  // Get all divs and find the one with shake class or check if any has it
                  const updatedOuterDiv = container.firstChild as HTMLElement;
                  const allDivs = updatedOuterDiv.querySelectorAll('div');
                  
                  // Check if any div has the shake class
                  let hasShakeClass = false;
                  allDivs.forEach((div) => {
                    if (div.className && div.className.includes('animate-shake')) {
                      hasShakeClass = true;
                    }
                  });

                  // Property: If effects are enabled and shouldShake is true,
                  // the shake class should be applied to at least one element
                  if (effectsEnabled) {
                    expect(hasShakeClass).toBe(true);
                  } else {
                    // If effects are disabled, shake should not be applied
                    expect(hasShakeClass).toBe(false);
                  }
                  
                  resolve();
                }, 50); // Small delay to allow useEffect to execute
              });
            }
          }
        ),
        { numRuns: 100 }
      );
    }, 10000); // Increase timeout to 10 seconds
  });
});
