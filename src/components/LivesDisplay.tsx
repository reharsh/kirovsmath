import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

const KIRO_ICON = "/assets/kiro_icon.png";
// Note: explode.png should be added to public/assets for explosion effect
// Fallback to kiro_icon2.png if explode.png is not available
const EXPLODE_IMAGE = "/assets/kiro_icon2.png";

type LifeStatus = 'active' | 'shaking' | 'exploding' | 'gone';

interface LifeState {
  id: number;
  status: LifeStatus;
}

export const LivesDisplay = () => {
  const lives = useGameStore((state) => state.lives);
  const [lifeStates, setLifeStates] = useState<LifeState[]>([
    { id: 0, status: 'active' },
    { id: 1, status: 'active' },
    { id: 2, status: 'active' },
  ]);

  useEffect(() => {
    // When lives decrease, trigger animation sequence
    const activeLives = lifeStates.filter(l => l.status !== 'gone').length;
    
    if (lives < activeLives) {
      // Find the first active life and start shake animation
      const lifeToLose = lifeStates.find(l => l.status === 'active');
      if (lifeToLose) {
        // Start shake
        setLifeStates(prev => 
          prev.map(l => l.id === lifeToLose.id ? { ...l, status: 'shaking' } : l)
        );

        // After shake, explode
        setTimeout(() => {
          setLifeStates(prev => 
            prev.map(l => l.id === lifeToLose.id ? { ...l, status: 'exploding' } : l)
          );

          // After explode, remove
          setTimeout(() => {
            setLifeStates(prev => 
              prev.map(l => l.id === lifeToLose.id ? { ...l, status: 'gone' } : l)
            );
          }, 300);
        }, 500);
      }
    } else if (lives > activeLives) {
      // Reset lives when starting new game
      setLifeStates([
        { id: 0, status: 'active' },
        { id: 1, status: 'active' },
        { id: 2, status: 'active' },
      ]);
    }
  }, [lives]);

  return (
    <div className="flex items-center gap-2">
      <AnimatePresence mode="popLayout">
        {lifeStates.map((life) => {
          if (life.status === 'gone') return null;

          return (
            <motion.div
              key={life.id}
              initial={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="relative w-8 h-8 md:w-10 md:h-10"
            >
              {life.status === 'exploding' ? (
                <motion.img
                  src={EXPLODE_IMAGE}
                  alt="Explode"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-contain"
                />
              ) : (
                <motion.img
                  src={KIRO_ICON}
                  alt="Life"
                  animate={
                    life.status === 'shaking'
                      ? {
                          x: [-4, 4, -4, 4, 0],
                          rotate: [-5, 5, -5, 5, 0],
                        }
                      : {}
                  }
                  transition={
                    life.status === 'shaking'
                      ? { duration: 0.5, ease: 'easeInOut' }
                      : {}
                  }
                  className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]"
                />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
