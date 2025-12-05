import { motion } from 'framer-motion';
import { useEffect } from 'react';

interface FloatingScoreAnimationProps {
  points: number;
  id: number;
  onComplete: (id: number) => void;
}

export const FloatingScoreAnimation = ({ points, id, onComplete }: FloatingScoreAnimationProps) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete(id);
    }, 1000);

    return () => clearTimeout(timer);
  }, [id, onComplete]);

  return (
    <motion.div
      initial={{ y: 0, opacity: 1, scale: 0.5 }}
      animate={{ y: -50, opacity: 0, scale: 1.5 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: 'easeOut' }}
      className="absolute text-emerald-400 font-black text-4xl drop-shadow-[0_2px_10px_rgba(16,185,129,0.8)] pointer-events-none"
      style={{ right: '0', top: '-20px' }}
    >
      +{points}
    </motion.div>
  );
};
