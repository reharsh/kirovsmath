import type { ReactNode } from 'react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowLeftIcon, Menu as MenuIcon } from 'lucide-react';
import { LifespanTimer } from './LifespanTimer';
import { LivesDisplay } from './LivesDisplay';
import { FloatingScoreAnimation } from './FloatingScoreAnimation';
import { useGameStore } from '../store/gameStore';
import { useShake } from '../hooks/useShake';

interface GameLayoutProps {
  children: ReactNode;
  onReturnToMenu: () => void;
}

interface ScoreAnimation {
  id: number;
  points: number;
}

const ScoreDisplay = ({ score }: { score: number }) => {
  return (
    <div className="text-right">
      <p className="text-sm text-zinc-400 uppercase tracking-wide">Score</p>
      <p className="text-3xl font-bold text-white">{score}</p>
    </div>
  );
};

export const GameLayout = ({ children, onReturnToMenu }: GameLayoutProps) => {
  const { score, timer, effectsEnabled } = useGameStore();
  const { shakeClass } = useShake();
  const [scoreAnimations, setScoreAnimations] = useState<ScoreAnimation[]>([]);
  const [prevScore, setPrevScore] = useState(score);
  
  const isCritical = timer < 10;

  // Track score changes and trigger animations
  if (score > prevScore) {
    const points = score - prevScore;
    setScoreAnimations(prev => [...prev, { id: Date.now(), points }]);
    setPrevScore(score);
  } else if (score !== prevScore) {
    setPrevScore(score);
  }

  const handleAnimationComplete = (id: number) => {
    setScoreAnimations(prev => prev.filter(anim => anim.id !== id));
  };

  return (
    <div 
      className={`
        min-h-screen bg-zinc-950 flex flex-col
        ${shakeClass}
        ${isCritical && effectsEnabled ? 'animate-pulse' : ''}
      `}
      style={{
        filter: isCritical && effectsEnabled 
          ? 'sepia(0.5) contrast(1.2)' 
          : 'none',
      }}
    >
      {/* Header */}
      <header className="border-b border-zinc-800 p-4 bg-zinc-950/80 backdrop-blur-sm relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Menu Button - Left */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReturnToMenu}
            className="
              p-3 rounded-lg
              bg-zinc-800 text-white border border-zinc-700
              hover:bg-zinc-700 hover:border-zinc-600
              transition-colors
            "
            title="Return to Menu"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </motion.button>

          {/* Lives Display - Center Left */}
          <LivesDisplay />

          {/* Timer - Center */}
          <div className="flex-1 flex justify-center">
            <LifespanTimer time={timer} isCritical={isCritical} />
          </div>

          {/* Score Display - Right */}
          <div className="relative">
            <ScoreDisplay score={score} />
            
            {/* Floating Score Animations */}
            <AnimatePresence>
              {scoreAnimations.map((anim) => (
                <FloatingScoreAnimation
                  key={anim.id}
                  id={anim.id}
                  points={anim.points}
                  onComplete={handleAnimationComplete}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="w-full max-w-4xl"
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 p-4 bg-zinc-950/80 backdrop-blur-sm relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <div className="text-zinc-500 text-sm">
            {effectsEnabled ? '🎨 Effects Enabled' : '🚫 Effects Disabled'}
          </div>
        </div>
      </footer>
    </div>
  );
};
