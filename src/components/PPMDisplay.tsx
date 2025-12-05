import { Zap } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

interface PPMDisplayProps {
  mode: 'rapid' | 'grid' | 'essentials';
  color: string;
}

export const PPMDisplay = ({ mode, color }: PPMDisplayProps) => {
  const highScores = useGameStore((state) => state.highScores);
  const ppm = highScores[mode];

  return (
    <div className="pt-4 border-t border-zinc-900/50 mt-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className={`w-3 h-3 ${color}`} />
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-600">
            Best Speed
          </span>
        </div>
        <div className={`text-lg font-black font-mono ${color} drop-shadow-[0_0_5px_currentColor]`}>
          {ppm} <span className="text-xs opacity-70">PPM</span>
        </div>
      </div>
    </div>
  );
};
