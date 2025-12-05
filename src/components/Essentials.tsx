import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Divide, 
  Pause, 
  Play, 
  Activity, 
  Terminal, 
  BrainCircuit, 
  Hash
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
// Ensure these utils exist in your project, or I can provide them if needed
import { getLCM, getGCD, getPrimeFactors, parsePrimeInput } from '../utils/mathUtils';

// --- ASSETS ---
const ESSENTIALS_BG_IMAGE = "/assets/essentials_bg.png"; 

// --- TYPES ---
type QuestionType = 'lcm' | 'gcd' | 'prime';

interface Question {
  type: QuestionType;
  numbers: number[];
  answer: number | number[];
}

// --- LOGIC HELPERS ---
const generateQuestion = (score: number): Question => {
  const types: QuestionType[] = ['lcm', 'gcd', 'prime'];
  const type = types[Math.floor(Math.random() * types.length)];
  
  // Adjust difficulty based on score
  const maxNum = score < 10 ? 20 : score < 20 ? 50 : 100;
  
  const num1 = Math.floor(Math.random() * (maxNum - 2)) + 2;
  const num2 = Math.floor(Math.random() * (maxNum - 2)) + 2;
  
  switch (type) {
    case 'lcm':
      return {
        type: 'lcm',
        numbers: [num1, num2],
        answer: getLCM(num1, num2),
      };
    case 'gcd':
      return {
        type: 'gcd',
        numbers: [num1, num2],
        answer: getGCD(num1, num2),
      };
    case 'prime':
      const numToFactor = Math.floor(Math.random() * (maxNum - 2)) + 2;
      return {
        type: 'prime',
        numbers: [numToFactor],
        answer: getPrimeFactors(numToFactor),
      };
  }
};

const getLabelText = (type: QuestionType) => {
    switch (type) {
        case 'lcm': return 'LEAST COMMON MULTIPLE';
        case 'gcd': return 'GREATEST COMMON DIVISOR';
        case 'prime': return 'PRIME FACTORIZATION';
    }
};

export const Essentials = () => {
  const { score, isPaused, addScore, addTime, loseLife, incrementProblemsSolved, togglePause } = useGameStore();
  
  const [question, setQuestion] = useState<Question | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedbackState, setFeedbackState] = useState<'neutral' | 'correct' | 'wrong'>('neutral');
  
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuestion(generateQuestion(score));
  }, []);

  // Auto-focus logic
  useEffect(() => {
    if (!isPaused) {
      inputRef.current?.focus();
    }
  }, [question, isPaused]);

  const validateAnswer = (input: string): boolean => {
    if (!question) return false;

    if (question.type === 'prime') {
      const userFactors = parsePrimeInput(input);
      if (!userFactors) return false;

      const correctFactors = (question.answer as number[]).sort((a, b) => a - b);
      
      if (userFactors.length !== correctFactors.length) return false;
      
      for (let i = 0; i < userFactors.length; i++) {
        if (userFactors[i] !== correctFactors[i]) return false;
      }
      return true;
    } else {
      const userAnswer = parseInt(input);
      if (isNaN(userAnswer)) return false;
      return userAnswer === question.answer;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPaused || !question || !userInput.trim()) return;

    const isCorrect = validateAnswer(userInput);

    if (isCorrect) {
      // CORRECT
      setFeedbackState('correct');
      addScore(20);
      addTime(8);
      incrementProblemsSolved();
      setTimeout(() => {
        setQuestion(generateQuestion(score + 20));
        setUserInput('');
        setFeedbackState('neutral');
      }, 500);
    } else {
      // WRONG
      setFeedbackState('wrong');
      loseLife();
      setTimeout(() => {
        setFeedbackState('neutral');
        setUserInput('');
      }, 500);
    }
  };

  // Variants
  const containerShake = {
    neutral: { x: 0 },
    wrong: { x: [-10, 10, -10, 10, 0], transition: { duration: 0.4 } }
  };

  if (!question) return <div className="text-violet-500 animate-pulse mt-10">INITIALIZING NEURAL NET...</div>;

  return (
    // Relative Container for GameLayout
    <div className="relative w-full h-full flex flex-col items-center justify-center min-h-[50vh]">
      
      {/* --- BACKGROUND --- */}
      <div className="fixed inset-0 z-0 flex pointer-events-none">
        {/* Left Side */}
        <div className="w-1/2 h-full overflow-hidden relative">
             <img 
               src={ESSENTIALS_BG_IMAGE} 
               alt="" 
               className="w-full h-full object-cover opacity-40 mix-blend-luminosity scale-110"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-black/90 to-transparent" />
        </div>
        {/* Right Side (Flipped) */}
        <div className="w-1/2 h-full overflow-hidden relative">
             <img 
               src={ESSENTIALS_BG_IMAGE} 
               alt="" 
               className="w-full h-full object-cover opacity-40 mix-blend-luminosity scale-x-[-1] scale-110"
             />
             <div className="absolute inset-0 bg-gradient-to-l from-black/90 to-transparent" />
        </div>
        {/* Violet Overlay */}
        <div className="absolute inset-0 bg-violet-950/20 mix-blend-overlay" />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      {/* Flash Feedback Layer */}
      <motion.div 
        animate={feedbackState}
        variants={{
            neutral: { opacity: 0 },
            correct: { opacity: 0.2, backgroundColor: "#10b981" },
            wrong: { opacity: 0.4, backgroundColor: "#be123c" }
        }}
        className="fixed inset-0 z-0 pointer-events-none mix-blend-overlay"
      />

      {/* --- PAUSE CONTROL --- */}
      <div className="absolute -top-12 right-0 z-50">
          <button 
            onClick={togglePause}
            className="flex items-center gap-2 px-3 py-1 bg-zinc-900/80 border border-zinc-700 hover:border-violet-500 hover:text-white transition-all rounded text-zinc-400"
          >
              {isPaused ? <Play className="w-4 h-4 text-violet-500" /> : <Pause className="w-4 h-4" />}
              <span className="text-xs font-bold tracking-widest uppercase">
                {isPaused ? 'RESUME' : 'PAUSE'}
              </span>
          </button>
      </div>

      {/* --- MAIN GAME CONTENT --- */}
      <motion.div 
        animate={feedbackState}
        variants={containerShake}
        className="relative z-10 w-full max-w-4xl flex flex-col items-center gap-12"
      >

          {/* QUESTION DATA PACKET */}
          <div className="relative w-full max-w-2xl bg-black/60 border border-violet-900/50 p-8 rounded-xl backdrop-blur-sm shadow-[0_0_40px_-10px_rgba(139,92,246,0.2)]">
               {/* Header Decor */}
               <div className="flex items-center justify-between mb-8 border-b border-violet-900/30 pb-4">
                   <div className="flex items-center gap-3 text-violet-400">
                       <BrainCircuit className="w-6 h-6" />
                       <span className="text-sm font-mono tracking-[0.2em] font-bold">
                           {getLabelText(question.type)}
                       </span>
                   </div>
                   <div className="text-xs font-mono text-violet-800">
                       PKT_ID: {Math.floor(Math.random() * 9999)}
                   </div>
               </div>

               {/* The Numbers */}
               <div className="flex justify-center items-center gap-8 md:gap-16">
                   {question.numbers.map((num, i) => (
                       <div key={i} className="text-center">
                           <div className="text-7xl md:text-8xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(139,92,246,0.4)]">
                               {num}
                           </div>
                           <div className="text-xs text-zinc-500 font-mono mt-2">INT_0{i+1}</div>
                       </div>
                   ))}
               </div>
          </div>

          {/* INPUT AREA */}
          <form onSubmit={handleSubmit} className="w-full max-w-lg relative">
              <div className="relative group">
                  <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 text-violet-500 animate-pulse" />
                  
                  <input
                      ref={inputRef}
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      disabled={isPaused}
                      className="w-full bg-black/40 border-b-4 border-zinc-800 focus:border-violet-600 
                                  text-4xl md:text-5xl text-center text-white font-mono py-6 pl-12
                                  focus:outline-none transition-colors duration-300
                                  placeholder-zinc-800 caret-violet-500 disabled:opacity-50"
                      placeholder={question.type === 'prime' ? "2 2 3" : "?"}
                      autoComplete="off"
                  />
                  
                  {/* Hints */}
                  <div className="absolute -bottom-10 left-0 w-full text-center">
                    {question.type === 'prime' ? (
                         <div className="text-xs text-violet-400 font-mono animate-pulse">
                             Syntax: Space separated factors (e.g. "2 3 5")
                         </div>
                    ) : (
                         <div className="text-xs text-zinc-600 font-mono uppercase tracking-widest">
                             Awaiting Numeric Input...
                         </div>
                    )}
                  </div>
              </div>
          </form>

      </motion.div>

      {/* --- PAUSE OVERLAY --- */}
      <AnimatePresence>
        {isPaused && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center"
            >
                <div className="text-center space-y-4">
                    <div className="inline-block p-4 border-2 border-violet-500 rounded-full mb-4">
                        <Divide className="w-8 h-8 text-violet-500" />
                    </div>
                    <h2 className="text-4xl font-black text-white tracking-widest uppercase border-b-2 border-violet-900 pb-4">
                        Analysis Halted
                    </h2>
                    <p className="text-zinc-500 text-sm font-mono">Calculation Stream Paused</p>
                    <button 
                        onClick={togglePause}
                        className="mt-8 px-8 py-3 bg-violet-900/40 border border-violet-500 hover:bg-violet-500/20 text-violet-300 font-bold tracking-widest uppercase transition-all rounded-sm"
                    >
                        Resume Stream
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative Footer Status */}
      <div className="absolute bottom-0 w-full flex justify-center opacity-40 pointer-events-none">
          <div className="flex items-center gap-2 text-xs font-mono text-violet-900 uppercase tracking-widest">
             <Hash className="w-3 h-3" />
             <span>Algorithm: Recursive</span>
             <span className="mx-2">|</span>
             <Activity className="w-3 h-3 animate-pulse" />
             <span>Cpu_Load: 98%</span>
          </div>
      </div>

    </div>
  );
};