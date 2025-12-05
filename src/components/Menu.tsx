
import { motion } from 'framer-motion';
import { 
  Zap, 
  Grid3X3, 
  Divide, 
  Activity, 
  Eye, 
  EyeOff,
  Settings as SettingsIcon,
  Volume2,
  VolumeX
} from 'lucide-react';
import { TimeLimitSelector } from './TimeLimitSelector';
import { PPMDisplay } from './PPMDisplay';
import { useGameStore } from '../store/gameStore';

// --- IMAGE ASSET PATHS ---
// IMPORTANT: Replace these paths with your actual image locations in the public folder.
const MAIN_BG_IMAGE = "/assets/main_ghost_bg.png";       
const RAPID_BG_IMAGE = "/assets/rapid_fire_bg.png";      
const GRID_BG_IMAGE = "/assets/grid_lock_bg.png";        
const ESSENTIALS_BG_IMAGE = "/assets/essentials_bg.png"; 

// NEW: Path for the square icon next to the title
const GAME_ICON = "/assets/kiro_icon.png"; 

type GameMode = 'rapid' | 'grid' | 'essentials';

interface MenuProps {
  onSelectMode: (mode: GameMode) => void;
  onOpenSettings: () => void;
}

export const Menu = ({ onSelectMode, onOpenSettings }: MenuProps) => {
  const effectsEnabled = useGameStore((state) => state.effectsEnabled);
  const audioEnabled = useGameStore((state) => state.audioEnabled);
  const highScores = useGameStore((state) => state.highScores);
  const toggleEffects = useGameStore((state) => state.toggleEffects);
  const toggleAudio = useGameStore((state) => state.toggleAudio);

  // Calculate average PPM
  const averagePPM = (() => {
    const scores = [highScores.rapid, highScores.grid, highScores.essentials].filter(s => s > 0);
    return scores.length > 0 
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
  })();

  const modes = [
    {
      id: 'rapid' as GameMode,
      title: 'RAPID FIRE',
      subtitle: 'SURVIVAL ARITHMETIC',
      description: 'Solve fast. The timer bleeds. One mistake costs you time.',
      icon: <Zap className="w-8 h-8" />,
      bgImage: RAPID_BG_IMAGE,
      color: 'text-rose-500', 
      bgGradient: 'from-rose-900/50 via-black/50 to-black/10',
      borderColor: 'group-hover:border-rose-500',
      glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(244,63,94,0.6)]',
      boxShadow: 'shadow-[inset_0_0_20px_rgba(244,63,94,0.1)]'
    },
    {
      id: 'grid' as GameMode,
      title: 'GRID LOCK',
      subtitle: 'SPATIAL LOGIC',
      description: 'Construct the equations. The walls are closing in.',
      icon: <Grid3X3 className="w-8 h-8" />,
      bgImage: GRID_BG_IMAGE,
      color: 'text-cyan-400',
      bgGradient: 'from-cyan-900/50 via-black/50 to-black/10',
      borderColor: 'group-hover:border-cyan-400',
      glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(34,211,238,0.6)]',
      boxShadow: 'shadow-[inset_0_0_20px_rgba(34,211,238,0.1)]'
    },
    {
      id: 'essentials' as GameMode,
      title: 'ESSENTIALS',
      subtitle: 'NUMBER THEORY',
      description: 'LCM, GCD, Primes. Prove you know the ancient laws.',
      icon: <Divide className="w-8 h-8" />,
      bgImage: ESSENTIALS_BG_IMAGE,
      color: 'text-violet-500', 
      bgGradient: 'from-violet-900/50 via-black/50 to-black/10',
      borderColor: 'group-hover:border-violet-500',
      glow: 'group-hover:shadow-[0_0_40px_-5px_rgba(139,92,246,0.6)]',
      boxShadow: 'shadow-[inset_0_0_20px_rgba(139,92,246,0.1)]'
    },
  ];

  return (
    // MASTER CONTAINER
    <div className="fixed inset-0 w-full h-full bg-black font-mono text-zinc-300 selection:bg-violet-900 selection:text-white overflow-y-auto relative">
      
      {/* --- FIXED TOP RIGHT BUTTONS --- */}
      <div className="fixed top-6 right-6 z-50 flex gap-3">
        {/* Audio Toggle Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleAudio}
          className="
            w-12 h-12 rounded-lg
            bg-zinc-900/80 backdrop-blur-sm border-2 border-zinc-700
            hover:border-violet-500 hover:bg-zinc-800
            transition-all
            flex items-center justify-center
            shadow-lg
          "
          title={audioEnabled ? "Mute Background Music" : "Unmute Background Music"}
        >
          {audioEnabled ? (
            <Volume2 className="w-5 h-5 text-violet-400" />
          ) : (
            <VolumeX className="w-5 h-5 text-zinc-500" />
          )}
        </motion.button>

        {/* Settings Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenSettings}
          className="
            w-12 h-12 rounded-lg
            bg-zinc-900/80 backdrop-blur-sm border-2 border-zinc-700
            hover:border-blue-500 hover:bg-zinc-800
            transition-all
            flex items-center justify-center
            shadow-lg
          "
          title="Settings"
        >
          <SettingsIcon className="w-5 h-5 text-zinc-400" />
        </motion.button>
      </div>

      {/* --- ATMOSPHERIC LAYERS --- */}

      {/* 1. MAIN BACKGROUND IMAGE */}
      <div className="fixed inset-0 z-0">
        <img 
          src={MAIN_BG_IMAGE} 
          alt="" 
          className="w-full h-full object-cover opacity-50 mix-blend-luminosity scale-105"
        />
      </div>
      
      {/* 2. Mascot Aura */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[600px] bg-violet-900/30 blur-[150px] rounded-full pointer-events-none z-0" />

      {/* 3. Subtle Grid */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(20,20,20,1)_1px,transparent_1px),linear-gradient(90deg,rgba(20,20,20,1)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20 pointer-events-none z-0" />
      
      {/* 4. Effects Toggle */}
      {effectsEnabled && (
        <>
         <div className="fixed inset-0 pointer-events-none z-50 opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_2px,3px_100%]" />
         <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        </>
      )}

      {/* --- CONTENT WRAPPER --- */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 flex flex-col min-h-screen">
        
        {/* HEADER SECTION */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-zinc-800/50 pb-8 mb-20">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-600 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-700"></span>
              </span>
              <span className="text-sm font-black tracking-[0.2em] text-rose-600 uppercase drop-shadow-[0_0_5px_rgba(225,29,72,0.5)]">
                What's scarier than maths? ...Nothing!
              </span>
            </div>
            
            {/* UPDATED TITLE WITH SQUARE IMAGE ICON */}
            <div className="flex items-center justify-center">
                {/* Square Icon Image */}
                <img 
                  src={GAME_ICON} 
                  alt="Kiro Icon" 
                  className="w-36 h-36 md:w-48 md:h-42 object-cover"
                />

                <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-white drop-shadow-lg">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-violet-500 to-cyan-400 filter drop-shadow-[0_0_10px_rgba(139,92,246,0.3)]">EVIL</span>
                <br />
                KIRO
                </h1>
            </div>
          </motion.div>

          {/* AVERAGE PPM DISPLAY */}
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="mt-10 md:mt-0"
          >
            <div className="relative group bg-black border-2 border-violet-900/80 p-6 min-w-[200px] shadow-[0_0_20px_-5px_rgba(139,92,246,0.3)] overflow-hidden">
              <div className="absolute inset-0 bg-violet-900/20 mix-blend-overlay opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 text-xs text-violet-400 uppercase tracking-widest font-bold">
                  <Activity className="w-4 h-4" /> Average Maths Speed
                </div>
                <div className="text-5xl font-black text-white font-mono tracking-wider drop-shadow-[0_0_10px_rgba(139,92,246,0.8)]">
                  {averagePPM}
                </div>
                <div className="text-xs text-violet-400 font-mono uppercase tracking-widest">
                  PPM
                </div>
              </div>
              <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(139,92,246,0.1)_50%)] bg-[size:100%_4px]" />
            </div>
          </motion.div>
        </header>

        {/* CARDS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-auto">
          {modes.map((mode, index) => (
            <motion.button
              key={mode.id}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.15 }}
              onClick={() => onSelectMode(mode.id)}
              className={`
                group relative h-[28rem] w-full text-left
                bg-black/80 
                border-2 border-zinc-800
                flex flex-col p-8
                transition-all duration-500 ease-out
                overflow-hidden
                ${mode.borderColor} ${mode.glow}
                hover:-translate-y-2 
              `}
            >
              {/* --- DYNAMIC CARD BACKGROUND TEXTURE --- */}
              <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                 <img 
                   src={mode.bgImage} 
                   alt="" 
                   className="w-full h-full object-cover grayscale opacity-30 mix-blend-overlay transform transition-all duration-700 ease-in-out scale-100 group-hover:grayscale-0 group-hover:opacity-60 group-hover:scale-110"
                 />
                 <div className="absolute inset-0 bg-black/70 group-hover:bg-black/50 transition-colors duration-500"></div>
              </div>
              
              {/* Inner shadow for depth */}
              <div className={`absolute inset-0 z-10 pointer-events-none ${mode.boxShadow} opacity-50 group-hover:opacity-100 transition-opacity`} />


              {/* Card Header: Icon & Number */}
              <div className="relative z-20 flex justify-between items-start mb-8">
                <div className={`
                  p-4 bg-black border-2 border-zinc-800 
                  ${mode.color} group-hover:scale-105 transition-transform duration-300 shadow-xl shadow-black/50
                  group-hover:border-current
                `}>
                  {mode.icon}
                </div>
                <div className="text-7xl font-black text-zinc-900/80 group-hover:text-zinc-800 transition-colors select-none font-sans tracking-tighter" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.1)'}}>
                  0{index + 1}
                </div>
              </div>

              {/* Card Content */}
              <div className="relative z-20 mt-auto space-y-4 flex flex-col">
                <div>
                  <h3 className={`text-xs font-bold tracking-[0.3em] mb-2 opacity-80 group-hover:opacity-100 transition-opacity ${mode.color} drop-shadow-[0_0_2px_currentColor]`}>
                    {mode.subtitle}
                  </h3>
                  <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-none group-hover:tracking-wide transition-all duration-300 drop-shadow-md">
                    {mode.title}
                  </h2>
                </div>
                
                <p className="text-zinc-500 text-sm leading-relaxed border-l-2 border-zinc-900 pl-4 group-hover:border-zinc-700 transition-colors group-hover:text-zinc-300">
                  {mode.description}
                </p>

                {/* Time Limit Selector */}
                <TimeLimitSelector mode={mode.id} color={mode.color} />

                {/* Call to Action */}
                <div className="pt-2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
                  <span className={`text-sm font-black uppercase tracking-widest ${mode.color} drop-shadow-[0_0_3px_currentColor]`}>
                    [ ENTER ]
                  </span>
                  <Activity className={`w-5 h-5 ${mode.color} animate-pulse`} />
                </div>

                {/* PPM Display */}
                <PPMDisplay mode={mode.id} color={mode.color} />
              </div>
            </motion.button>
          ))}
        </div>

        {/* FOOTER */}
        <footer className="mt-16 flex flex-col md:flex-row justify-between items-center border-t border-zinc-900/50 pt-8 text-sm relative z-20">
            <button 
              onClick={toggleEffects}
              className="flex items-center gap-3 px-4 py-2 bg-black hover:bg-zinc-900 border border-zinc-800 transition-colors text-zinc-500 hover:text-white group"
            >
              {effectsEnabled ? <Eye className="w-4 h-4 text-violet-500 group-hover:text-violet-400" /> : <EyeOff className="w-4 h-4" />}
              <span className="uppercase tracking-widest font-bold text-xs">
                Visual Effects: <span className={effectsEnabled ? 'text-white' : 'text-zinc-600'}>{effectsEnabled ? 'ON' : 'OFF'}</span>
              </span>
            </button>

            <div className="mt-4 md:mt-0 text-zinc-700 uppercase tracking-widest text-xs flex gap-6 font-bold">
               <span className="hover:text-rose-500 transition-colors cursor-default">ID: SUBJECT_7392</span>
               <span className="hover:text-rose-500 transition-colors cursor-default animate-pulse">STATUS: UNSTABLE</span>
            </div>
        </footer>
      </div>
    </div>
  );
};