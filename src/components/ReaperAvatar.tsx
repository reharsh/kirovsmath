import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useShake } from '../hooks/useShake';
import { useGameStore } from '../store/gameStore';

type Mood = 'neutral' | 'annoyed' | 'furious';

interface ReaperAvatarProps {
  score: number;
  shouldShake: boolean;
}

/**
 * ReaperAvatar component displays the Death avatar with mood-based animations
 * 
 * Mood mapping:
 * - neutral (0-10): Static hooded figure
 * - annoyed (11-20): Twitching animation with glowing red eyes
 * - furious (21+): Constant vibration with red background flashing
 * 
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */
export const ReaperAvatar = ({ score, shouldShake }: ReaperAvatarProps) => {
  const effectsEnabled = useGameStore((state) => state.effectsEnabled);
  const { trigger, shakeClass } = useShake();

  // Determine mood based on score
  const getMood = (score: number): Mood => {
    if (score >= 21) return 'furious';
    if (score >= 11) return 'annoyed';
    return 'neutral';
  };

  const mood = getMood(score);

  // Trigger shake animation when shouldShake changes to true
  useEffect(() => {
    if (shouldShake) {
      trigger();
    }
  }, [shouldShake, trigger]);

  // Twitch animation for annoyed mood
  const twitchAnimation = mood === 'annoyed' && effectsEnabled
    ? {
        rotate: [-5, 5, -5, 0],
        transition: {
          duration: 0.5,
          repeat: Infinity,
          repeatDelay: 2,
          ease: 'easeInOut' as const,
        },
      }
    : {};

  // Vibration animation for furious mood
  const vibrationAnimation = mood === 'furious' && effectsEnabled
    ? {
        x: [-1, 1, -1, 1, 0],
        y: [-1, 1, -1, 1, 0],
        transition: {
          duration: 0.1,
          repeat: Infinity,
          ease: 'linear' as const,
        },
      }
    : {};

  return (
    <div className="relative">
      {/* Red background flash for furious mood */}
      {mood === 'furious' && effectsEnabled && (
        <motion.div
          className="absolute inset-0 bg-red-500 rounded-full -z-10"
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Avatar container with shake effect */}
      <motion.div
        className={`${shakeClass}`}
        animate={mood === 'annoyed' ? twitchAnimation : mood === 'furious' ? vibrationAnimation : {}}
      >
        {/* Neutral mood SVG */}
        {mood === 'neutral' && (
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Death avatar in neutral mood"
          >
            {/* Hooded figure */}
            <path
              d="M40 10 L20 30 L20 60 L30 70 L50 70 L60 60 L60 30 Z"
              fill="#1f1f1f"
              stroke="#666"
              strokeWidth="2"
            />
            {/* Hood shadow */}
            <ellipse cx="40" cy="35" rx="15" ry="20" fill="#0a0a0a" />
            {/* Eyes */}
            <circle cx="33" cy="35" r="3" fill="#888" />
            <circle cx="47" cy="35" r="3" fill="#888" />
          </svg>
        )}

        {/* Annoyed mood SVG */}
        {mood === 'annoyed' && (
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Death avatar in annoyed mood"
          >
            {/* Hooded figure */}
            <path
              d="M40 10 L20 30 L20 60 L30 70 L50 70 L60 60 L60 30 Z"
              fill="#1f1f1f"
              stroke="#666"
              strokeWidth="2"
            />
            {/* Hood shadow */}
            <ellipse cx="40" cy="35" rx="15" ry="20" fill="#0a0a0a" />
            {/* Glowing red eyes */}
            <circle cx="33" cy="35" r="4" fill="#ef4444" />
            <circle cx="33" cy="35" r="6" fill="#ef4444" opacity="0.3" />
            <circle cx="47" cy="35" r="4" fill="#ef4444" />
            <circle cx="47" cy="35" r="6" fill="#ef4444" opacity="0.3" />
            {/* Furrowed brow */}
            <path
              d="M28 30 L33 32"
              stroke="#ef4444"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M52 30 L47 32"
              stroke="#ef4444"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}

        {/* Furious mood SVG */}
        {mood === 'furious' && (
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Death avatar in furious mood"
          >
            {/* Hooded figure with darker appearance */}
            <path
              d="M40 10 L20 30 L20 60 L30 70 L50 70 L60 60 L60 30 Z"
              fill="#0a0a0a"
              stroke="#ef4444"
              strokeWidth="3"
            />
            {/* Hood shadow */}
            <ellipse cx="40" cy="35" rx="15" ry="20" fill="#000" />
            {/* Intense glowing red eyes */}
            <circle cx="33" cy="35" r="5" fill="#dc2626" />
            <circle cx="33" cy="35" r="8" fill="#ef4444" opacity="0.5" />
            <circle cx="33" cy="35" r="11" fill="#ef4444" opacity="0.2" />
            <circle cx="47" cy="35" r="5" fill="#dc2626" />
            <circle cx="47" cy="35" r="8" fill="#ef4444" opacity="0.5" />
            <circle cx="47" cy="35" r="11" fill="#ef4444" opacity="0.2" />
            {/* Angry brow */}
            <path
              d="M25 28 L33 32"
              stroke="#dc2626"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M55 28 L47 32"
              stroke="#dc2626"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Menacing mouth */}
            <path
              d="M30 45 Q40 50 50 45"
              stroke="#dc2626"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        )}
      </motion.div>
    </div>
  );
};
