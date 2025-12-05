import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Activity, Pause, Play, AlertTriangle } from 'lucide-react';

// --- ASSETS ---
const RAPID_BG_IMAGE = "/assets/rapid_fire_bg.png"; 

// --- TYPES ---
type Operator = '+' | '-' | '*' | '/';

interface Equation {
  operandA: number;
  operandB: number;
  operator: Operator;
  answer: number;
}

interface DifficultyParams {
  max: number;
  operators: Operator[];
  allowNegative?: boolean;
}

// --- LOGIC HELPERS ---
export function getDifficultyParams(score: number): DifficultyParams {
  if (score < 11) return { max: 20, operators: ['+', '-'] };
  if (score < 21) return { max: 50, operators: ['+', '-', '*'] };
  return { max: 50, operators: ['+', '-', '*', '/'], allowNegative: true };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}

function generateDivisionProblem(max: number): Equation {
  const divisor = randomInt(2, Math.min(13, max));
  const quotient = randomInt(1, Math.floor(max / divisor) + 1);
  const dividend = divisor * quotient;
  
  return { operandA: dividend, operandB: divisor, operator: '/', answer: quotient };
}

export function generateEquation(score: number): Equation {
  const params = getDifficultyParams(score);
  const operator = params.operators[randomInt(0, params.operators.length)];
  
  if (operator === '/') return generateDivisionProblem(params.max);
  
  let operandA = randomInt(1, params.max + 1);
  let operandB = randomInt(1, params.max + 1);
  let answer: number;
  
  switch (operator) {
    case '+': answer = operandA + operandB; break;
    case '-': 
      answer = operandA - operandB;
      if (!params.allowNegative && answer < 0) {
        [operandA, operandB] = [operandB, operandA];
        answer = operandA - operandB;
      }
      break;
    case '*': answer = operandA * operandB; break;
    default: answer = 0;
  }
  
  return { operandA, operandB, operator, answer };
}

export const RapidFire = () => {
  const { score, isPaused, addScore, addTime, loseLife, incrementProblemsSolved, togglePause } = useGameStore();
  
  const [equation, setEquation] = useState<Equation>(() => generateEquation(score));
  const [userInput, setUserInput] = useState('');
  const [feedbackState, setFeedbackState] = useState<'neutral' | 'correct' | 'wrong'>('neutral');
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus logic
  useEffect(() => {
    if (!isPaused) {
      inputRef.current?.focus();
    }
  }, [equation, isPaused]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPaused) return;

    const userAnswer = parseInt(userInput, 10);
    if (isNaN(userAnswer)) return;

    if (userAnswer === equation.answer) {
      // CORRECT
      addScore(10);
      addTime(5); // Bonus time
      incrementProblemsSolved();
      setFeedbackState('correct');
      setTimeout(() => setFeedbackState('neutral'), 200);
      setEquation(generateEquation(score + 10));
    } else {
      // WRONG
      loseLife();
      setFeedbackState('wrong');
      setTimeout(() => setFeedbackState('neutral'), 500);
      setEquation(generateEquation(score)); 
    }
    setUserInput('');
  };

  // Input Shake Animation
  const containerShake = {
    neutral: { x: 0 },
    wrong: { x: [-10, 10, -10, 10, 0], transition: { duration: 0.4 } }
  };

  return (
    // Relative container to hold the game content
    <div className="relative w-full h-full flex flex-col items-center justify-center min-h-[50vh]">
      
      {/* --- BACKGROUND OVERRIDE --- 
          This sits fixed behind the GameLayout to give the specific Rapid Fire horror vibe 
      */}
      <div className="fixed inset-0 z-0 flex pointer-events-none">
        {/* Left Side */}
        <div className="w-1/2 h-full overflow-hidden relative">
             <img 
               src={RAPID_BG_IMAGE} 
               alt="" 
               className="w-full h-full object-cover opacity-40 mix-blend-luminosity scale-110"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-black/90 to-transparent" />
        </div>
        {/* Right Side (Flipped) */}
        <div className="w-1/2 h-full overflow-hidden relative">
             <img 
               src={RAPID_BG_IMAGE} 
               alt="" 
               className="w-full h-full object-cover opacity-40 mix-blend-luminosity scale-x-[-1] scale-110"
             />
             <div className="absolute inset-0 bg-gradient-to-l from-black/90 to-transparent" />
        </div>
        {/* Darkening Overlay */}
        <div className="absolute inset-0 bg-black/50" />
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
            className="flex items-center gap-2 px-3 py-1 bg-zinc-900/80 border border-zinc-700 hover:border-amber-500 hover:text-white transition-all rounded text-zinc-400"
          >
              {isPaused ? <Play className="w-4 h-4 text-amber-500" /> : <Pause className="w-4 h-4" />}
              <span className="text-xs font-bold tracking-widest uppercase">
                {isPaused ? 'RESUME' : 'PAUSE'}
              </span>
          </button>
      </div>

      {/* --- MAIN GAME CONTENT --- */}
      <motion.div 
        animate={feedbackState}
        variants={containerShake}
        className="relative z-10 w-full max-w-4xl flex flex-col items-center"
      >

          {/* THE EQUATION */}
          <div className="mb-12 relative">
              <div className="flex items-center gap-4 md:gap-6 text-7xl md:text-9xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                  <span className="tabular-nums">{equation.operandA}</span>
                  <span className="text-rose-500 drop-shadow-[0_0_20px_rgba(244,63,94,0.8)]">{equation.operator}</span>
                  <span className="tabular-nums">{equation.operandB}</span>
              </div>
              <div className="absolute -bottom-4 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-900 to-transparent opacity-50" />
          </div>

          {/* INPUT AREA */}
          <form onSubmit={handleSubmit} className="w-full max-w-lg relative">
              <div className="relative group">
                  <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 text-rose-500 animate-pulse" />
                  
                  <input
                      ref={inputRef}
                      type="text"
                      inputMode="numeric"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      disabled={isPaused}
                      className="w-full bg-black/40 border-b-4 border-zinc-800 focus:border-rose-600 
                                  text-6xl md:text-7xl text-center text-white font-mono py-8 pl-12
                                  focus:outline-none transition-colors duration-300
                                  placeholder-zinc-800 caret-rose-500 disabled:opacity-50"
                      placeholder="?"
                      autoComplete="off"
                  />
                  
                   {/* Difficulty Indicator */}
                  <div className="absolute -bottom-8 left-0 w-full text-center">
                    <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                        <AlertTriangle className={`w-3 h-3 ${score > 20 ? 'text-rose-500' : 'text-zinc-600'}`} />
                        HORROR Level: <span className={score > 20 ? "text-rose-500 animate-pulse" : "text-zinc-400"}>
                            {score < 11 ? 'NOT SO SCARY' : score < 21 ? 'SCARY' : 'OHHHHHHH......'}
                        </span>
                    </div>
                  </div>
              </div>
          </form>
      </motion.div>

      {/* --- PAUSE OVERLAY --- */}
      <AnimatePresence>
        {isPaused && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center"
            >
                <div className="text-center space-y-4">
                    <h2 className="text-4xl font-black text-white tracking-widest uppercase border-b-2 border-rose-600 pb-2">
                        System Halted
                    </h2>
                    <p className="text-zinc-500 text-sm font-mono">Time Dilation Active</p>
                    <button 
                        onClick={togglePause}
                        className="mt-8 px-8 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold tracking-widest uppercase transition-colors rounded-sm"
                    >
                        Resume Protocol
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>
      
      {/* Decorative Footer Status (Inside Game Area) */}
      <div className="absolute bottom-0 w-full flex justify-center opacity-30 pointer-events-none">
          <div className="flex items-center gap-2 text-xs font-mono text-rose-900 uppercase tracking-widest">
             <Activity className="w-3 h-3 animate-pulse" />
             <span>Neural Link Established</span>
          </div>
      </div>
    </div>
  );
};