import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  RotateCcw, 
  LogOut, 
  Trophy, 
  Activity,
  Zap,
  MessageSquare
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';

// --- ASSETS ---
// Replace with your actual image paths
const GAME_OVER_BG_IMAGE = "/assets/main_ghost_bg.png"; 
const KIRO_ICON = "/assets/kiro_icon.png";

// --- DIALOGUES ---
const KIRO_DIALOGUES = [
  "Ahh, better luck next time.",
  "Math is not for everyone, mortal.",
  "Nothing is scarier than calculus... except me.",
  "Your logic circuits seem... fried.",
  "Is that the best your neural net can do?",
  "A valiant effort. For a human.",
  "The numbers... they don't lie. You lost.",
  "Back to the void with you.",
  "Error 404: Mathematical Competence Not Found."
];

interface GameOverScreenProps {
  onPlayAgain: () => void;
  onRestart: () => void;
}

export const GameOverScreen = ({ onPlayAgain, onRestart }: GameOverScreenProps) => {
  const { score, currentMode, highScores, problemsSolved, startTime, timeLimit } = useGameStore();
  const [dialogue, setDialogue] = useState('');

  // Calculate PPM
  const elapsedSeconds = startTime 
    ? Math.max(1, Math.floor((Date.now() - startTime) / 1000))
    : timeLimit;
  const ppm = problemsSolved > 0 
    ? Math.round(problemsSolved / (elapsedSeconds / 60))
    : 0;

  // Get high score for current mode
  const modeKey = currentMode === 'rapid' || currentMode === 'grid' || currentMode === 'essentials' 
    ? currentMode 
    : 'rapid';
  const highScore = highScores[modeKey];
  const isNewHighScore = ppm > highScore && ppm > 0;

  // Set random dialogue on mount
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * KIRO_DIALOGUES.length);
    setDialogue(KIRO_DIALOGUES[randomIndex]);
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full bg-black font-mono text-zinc-300 overflow-hidden flex items-center justify-center">
      
      {/* --- BACKGROUND LAYERS --- */}
      <div className="fixed inset-0 z-0">
        <img 
          src={GAME_OVER_BG_IMAGE} 
          alt="" 
          className="w-full h-full object-cover opacity-50 mix-blend-luminosity grayscale scale-105"
        />
        {/* Red/Purple Gradient Overlay for "Game Over" feel */}
        <div className="absolute inset-0 bg-gradient-to-b from-rose-950/40 via-violet-950/40 to-black/80" />
        <div className="absolute inset-0 bg-black/60" />
      </div>
      
      {/* Scanlines & Noise */}
      <div className="fixed inset-0 pointer-events-none z-10 opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_2px,3px_100%]" />
      <div className="fixed inset-0 pointer-events-none z-10 opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* --- MAIN CONTENT --- */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-20 w-full max-w-3xl p-8 flex flex-col items-center gap-8"
      >
        
        {/* TITLE */}
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-rose-600 drop-shadow-[0_0_25px_rgba(225,29,72,0.6)] animate-pulse">
          GAME OVER
        </h1>

        {/* --- KIRO & DIALOGUE --- */}
        <div className="flex flex-col md:flex-row items-center gap-6 w-full max-w-2xl">
             {/* Kiro Icon */}
             <motion.img 
               src={KIRO_ICON} 
               alt="Kiro" 
               initial={{ x: -50, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               transition={{ delay: 0.2 }}
               className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border-2 border-violet-500/50 shadow-[0_0_30px_rgba(139,92,246,0.4)] object-cover"
             />
             
             {/* Dialogue Box */}
             <motion.div
               initial={{ x: 50, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               transition={{ delay: 0.3 }}
               className="relative flex-1 bg-black/60 border-2 border-violet-900/50 p-4 rounded-xl backdrop-blur-sm"
             >
                <MessageSquare className="absolute -top-3 -left-3 w-6 h-6 text-violet-500 bg-black rounded-full p-1 border border-violet-900" />
                <p className="text-violet-300 font-bold text-lg md:text-xl italic">
                    "{dialogue}"
                </p>
             </motion.div>
        </div>

        {/* --- METRICS PANEL --- */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="w-full bg-black/60 border-2 border-rose-900/50 rounded-xl backdrop-blur-sm p-6 shadow-[0_0_40px_-10px_rgba(225,29,72,0.2)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-rose-900/30">
            
            {/* SCORE */}
            <div className="flex flex-col items-center p-4">
               <div className="flex items-center gap-2 text-xs text-rose-400 uppercase tracking-widest font-bold mb-2">
                   <Trophy className="w-4 h-4" /> Final Score
               </div>
               <div className="text-5xl font-black text-white font-mono tracking-wider drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                   {score}
               </div>
            </div>
            
            {/* SPEED (PPM) */}
            <div className="flex flex-col items-center p-4">
               <div className="flex items-center gap-2 text-xs text-violet-400 uppercase tracking-widest font-bold mb-2">
                   <Zap className="w-4 h-4" /> Speed (PPM)
               </div>
               <div className="text-4xl font-black text-violet-400 font-mono tracking-wider drop-shadow-[0_0_10px_rgba(139,92,246,0.3)]">
                   {ppm} <span className="text-lg opacity-60">PPM</span>
               </div>
            </div>
            
            {/* BEST SPEED */}
            <div className="flex flex-col items-center p-4 relative">
               <div className="flex items-center gap-2 text-xs text-amber-400 uppercase tracking-widest font-bold mb-2">
                   <Activity className="w-4 h-4" /> Best Speed
               </div>
               <div className="text-4xl font-black text-amber-400 font-mono tracking-wider drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                   {highScore} <span className="text-lg opacity-60">PPM</span>
               </div>
               
               {/* New High Score Banner */}
               {isNewHighScore && (
                 <motion.div
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className="absolute -top-4 -right-4 bg-amber-500 text-black text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg shadow-amber-500/30 animate-bounce"
                 >
                   New Record!
                 </motion.div>
               )}
            </div>

          </div>
        </motion.div>

        {/* --- ACTION BUTTONS --- */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col md:flex-row gap-4 w-full md:w-auto mt-4"
        >
           <button
             onClick={onRestart}
             className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xl uppercase tracking-widest transition-colors rounded-lg shadow-lg shadow-rose-600/30 group"
           >
             <RotateCcw className="w-6 h-6 group-hover:-rotate-45 transition-transform" />
             Restart Level
           </button>
           
           <button
             onClick={onPlayAgain} // Maps to "Return to Menu"
             className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-zinc-800 hover:bg-zinc-700 border-2 border-zinc-700 text-zinc-300 hover:text-white font-bold text-xl uppercase tracking-widest transition-colors rounded-lg group"
           >
             <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
             Return to Menu
           </button>
        </motion.div>

      </motion.div>
    </div>
  );
};