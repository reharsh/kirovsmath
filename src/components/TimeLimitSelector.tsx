import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

interface TimeLimitOption {
  label: string;
  seconds: number;
}

const TIME_OPTIONS: TimeLimitOption[] = [
  { label: '15s', seconds: 15 },
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 },
];

interface TimeLimitSelectorProps {
  mode: 'rapid' | 'grid' | 'essentials';
  color: string;
}

export const TimeLimitSelector = ({ mode, color }: TimeLimitSelectorProps) => {
  const timeLimitSettings = useGameStore((state) => state.timeLimitSettings);
  const setTimeLimit = useGameStore((state) => state.setTimeLimit);
  
  const currentTimeLimit = timeLimitSettings[mode];

  const handleSelect = (seconds: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent button
    setTimeLimit(mode, seconds);
  };

  return (
    <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
      <div className={`flex items-center gap-2 text-xs ${color} opacity-70`}>
        <Clock className="w-3 h-3" />
        <span className="font-mono uppercase tracking-widest">Time Limit</span>
      </div>
      
      <div className="flex gap-2">
        {TIME_OPTIONS.map((option) => (
          <motion.button
            key={option.seconds}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => handleSelect(option.seconds, e)}
            className={`
              px-3 py-1 text-xs font-bold font-mono rounded
              border transition-all duration-200
              ${currentTimeLimit === option.seconds
                ? `${color} border-current bg-current/20 shadow-[0_0_10px_currentColor]`
                : 'text-zinc-500 border-zinc-800 bg-black/40 hover:border-zinc-600'
              }
            `}
          >
            {option.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
};
