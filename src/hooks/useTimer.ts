import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

/**
 * Custom hook to manage the game timer countdown
 * 
 * This hook:
 * - Decreases timer by 1 second per second when game is playing
 * - Triggers game over when timer reaches 0
 * - Cleans up interval on unmount to prevent memory leaks
 * - Integrates with Zustand store for timer state
 * 
 * Requirements: 4.2, 4.3, 4.5, 4.6
 */
export const useTimer = () => {
  const timer = useGameStore((state) => state.timer);
  const isPlaying = useGameStore((state) => state.isPlaying);
  const isPaused = useGameStore((state) => state.isPaused);
  const subtractTime = useGameStore((state) => state.subtractTime);

  useEffect(() => {
    // Only run timer when game is actively playing and not paused
    if (!isPlaying || isPaused) {
      return;
    }

    // If timer is already at 0, don't start interval
    if (timer <= 0) {
      return;
    }

    // Set up interval to decrease timer by 1 second every second
    const interval = setInterval(() => {
      subtractTime(1);
    }, 1000);

    // Cleanup function to prevent memory leaks
    return () => {
      clearInterval(interval);
    };
  }, [isPlaying, isPaused, timer, subtractTime]);
};
