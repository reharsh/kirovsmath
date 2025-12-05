import { useState } from 'react';
import { useGameStore } from '../store/gameStore';

/**
 * Custom hook to manage shake animations
 * 
 * This hook:
 * - Returns a trigger function to initiate shake effect
 * - Returns a shake class to apply to elements
 * - Checks effectsEnabled state before applying shake
 * - Implements 300ms shake duration with horizontal translation
 * 
 * Requirements: 5.4, 6.3, 6.5
 */
export const useShake = () => {
  const [isShaking, setIsShaking] = useState(false);
  const effectsEnabled = useGameStore((state) => state.effectsEnabled);

  /**
   * Trigger the shake animation
   * Only applies if effects are enabled
   */
  const trigger = () => {
    // Check if effects are enabled before applying shake
    if (!effectsEnabled) {
      return;
    }

    // Set shaking state to true
    setIsShaking(true);

    // Reset shaking state after 300ms
    setTimeout(() => {
      setIsShaking(false);
    }, 300);
  };

  // Return the shake class if currently shaking, empty string otherwise
  const shakeClass = isShaking ? 'animate-shake' : '';

  return { trigger, shakeClass };
};
