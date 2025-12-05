import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

interface LifespanTimerProps {
  time: number;
  isCritical: boolean;
}

export const LifespanTimer = ({ time, isCritical }: LifespanTimerProps) => {
  const effectsEnabled = useGameStore((state) => state.effectsEnabled);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage (assuming max time of 300 seconds)
  const MAX_TIME = 300;
  const progressPercentage = (time / MAX_TIME) * 100;

  // Heartbeat animation configuration
  const heartbeatAnimation = isCritical && effectsEnabled
    ? {
        scale: [1, 1.1, 1],
        transition: {
          duration: 0.8,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      }
    : {};

  return (
    <div className="flex flex-col items-center gap-2 w-full max-w-xs">
      {/* Timer display with heartbeat animation */}
      <motion.div
        className={`text-4xl font-bold tabular-nums ${
          isCritical ? 'text-red-500' : 'text-blue-500'
        }`}
        animate={heartbeatAnimation}
      >
        {formatTime(time)}
      </motion.div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            isCritical ? 'bg-red-500' : 'bg-blue-500'
          }`}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Critical state filters applied to parent container via CSS class */}
      {isCritical && effectsEnabled && (
        <style>{`
          .game-container {
            filter: sepia(0.5) contrast(1.2);
          }
        `}</style>
      )}
    </div>
  );
};
