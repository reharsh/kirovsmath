import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Skull, Activity, ShieldAlert } from 'lucide-react';

interface SeizureWarningProps {
  onAccept: () => void;
}

const MAIN_BG_IMAGE = "/assets/main_ghost_bg.png";

export const SeizureWarning = ({ onAccept }: SeizureWarningProps) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black font-mono overflow-hidden">
      
            {/* 1. MAIN BACKGROUND IMAGE */}
      <div className="fixed inset-0 z-0">
        <img 
          src={MAIN_BG_IMAGE} 
          alt="" 
          className="w-full h-full object-cover opacity-50 mix-blend-luminosity scale-105"
        />
      </div>
      {/* --- BACKGROUND LAYERS --- */}
      {/* 1. Red Pulse Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(150,0,0,0.1)_50%,rgba(50,0,0,0.8)_100%)] pointer-events-none" />
      
      {/* 2. Scanlines */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_2px,3px_100%] opacity-20 pointer-events-none" />
      
      {/* 3. Noise */}
      <div className="absolute inset-0 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none" />

      {/* --- WARNING MODAL --- */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="relative z-10 w-full max-w-lg mx-4 bg-black border-2 border-rose-900 p-1"
      >
        {/* Inner Border Container */}
        <div className="relative border border-rose-900/50 p-8 bg-zinc-950/90 backdrop-blur-xl shadow-[0_0_50px_-10px_rgba(225,29,72,0.3)]">
            
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-rose-600" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-rose-600" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-rose-600" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-rose-600" />

            {/* Header */}
            <div className="flex flex-col items-center text-center mb-8">
                <motion.div 
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mb-4 text-rose-600"
                >
                    <ShieldAlert className="w-16 h-16" />
                </motion.div>
                
                <h2 className="text-3xl font-black text-rose-600 uppercase tracking-[0.2em] border-b border-rose-900/50 pb-4 w-full">
                    Scare Alert
                </h2>
                <div className="text-[10px] text-rose-900 uppercase tracking-widest mt-1">
                    Neural Safety Protocol: Active
                </div>
            </div>

            {/* Content */}
            <div className="space-y-4 text-zinc-400 text-sm leading-relaxed border-l-2 border-rose-900/30 pl-4 mb-8">
                <p>
                    <strong className="text-white">WARNING:</strong> This simulation contains high-frequency 
                    <span className="text-rose-500 font-bold"> flashing lights</span>, 
                    <span className="text-rose-500 font-bold"> screen shaking</span>, and 
                    <span className="text-rose-500 font-bold"> visual distortions</span>.
                </p>
                <p>
                    These patterns may trigger seizures in individuals with photosensitive epilepsy. 
                    If you experience dizziness, altered vision, or disorientation, 
                    <strong className="text-white"> ABORT IMMEDIATELY</strong>.
                </p>
                <div className="flex items-center gap-2 text-xs text-zinc-600 mt-4 bg-black/50 p-2 rounded">
                    <Activity className="w-4 h-4" />
                    <span>Safety settings can be toggled in the main menu.</span>
                </div>
            </div>

            {/* Action Button */}
            <motion.button
                whileHover={{ scale: 1.02, backgroundColor: "rgba(225, 29, 72, 0.1)" }}
                whileTap={{ scale: 0.98 }}
                onClick={onAccept}
                className="
                    group relative w-full py-4 
                    bg-rose-950/20 border border-rose-700 
                    text-rose-500 font-bold tracking-widest uppercase
                    hover:text-white hover:border-rose-500 hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]
                    transition-all duration-300
                "
                autoFocus
            >
                <span className="relative z-10 flex items-center justify-center gap-2">
                    <Skull className="w-4 h-4" />
                    Accept Risk & Proceed
                </span>
                
                {/* Progress bar effect on hover */}
                <div className="absolute inset-0 bg-rose-600 w-0 group-hover:w-full transition-all duration-300 opacity-20" />
            </motion.button>
            
            <div className="mt-4 text-center text-[10px] text-zinc-700 font-mono">
                ID: SUB_AGREEMENT_V9.2 // WAIVER_SIGNED: FALSE
            </div>
        </div>
      </motion.div>
    </div>
  );
};