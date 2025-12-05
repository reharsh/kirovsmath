import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Grid3X3, 
  Cpu, 
  Pause, 
  Play, 
  Unlock,
  Lock,
  RefreshCw
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';

// --- IMPORTS FROM YOUR PROJECT ---
import puzzles from '../data'; 
import type { GridPuzzleData } from '../data/types';
import { validateGrid, verifySolution } from '../utils/gridValidation';

// --- ASSETS ---
const GRID_BG_IMAGE = "/assets/grid_lock_bg.png"; 

// --- TYPES ---
interface GridCellProps {
  value: string;
  isInput: boolean;
  isSelected: boolean;
  isInvalid: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

// --- SUB-COMPONENTS ---

const GridCell = ({ value, isInput, isSelected, isInvalid, onClick, row, col }: GridCellProps) => {
  // Stagger animation based on grid position
  const delay = (row + col) * 0.05;
  const isOperator = ['+', '-', '×', '÷', '='].includes(value);
  const isEmpty = value === '' || value === 'X';

  const cellBase = "relative w-12 h-12 md:w-14 md:h-14 flex items-center justify-center text-xl md:text-2xl font-mono font-bold transition-all duration-200 select-none";

  // FIXED CELL
  if (!isInput && !isEmpty) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay }}
        className={`${cellBase} ${isOperator ? 'text-zinc-500' : 'text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]'}`}
      >
        {isOperator ? (
            <span className="opacity-70">{value}</span>
        ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-900 border border-zinc-700 rounded-sm shadow-md">
                {value}
            </div>
        )}
      </motion.div>
    );
  }

  // INPUT CELL
  if (isInput) {
    return (
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={`
          ${cellBase}
          border-2 rounded-md
          ${isEmpty 
            ? 'border-cyan-900/60 bg-black/60 text-transparent hover:border-cyan-500/50' 
            : 'border-cyan-400 bg-cyan-950/50 text-white shadow-[0_0_10px_rgba(34,211,238,0.2)]'
          }
          ${isSelected ? '!border-amber-400 !shadow-[0_0_15px_rgba(251,191,36,0.5)]' : ''}
          ${isInvalid ? '!border-rose-600 !bg-rose-900/30 animate-pulse' : ''}
        `}
      >
        {isEmpty && <div className="w-1.5 h-1.5 rounded-full bg-cyan-900/50" />}
        {value !== 'X' && value}
      </motion.button>
    );
  }
  return <div className={cellBase} />;
};

interface TileProps {
  value: number;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
}

const Tile = ({ value, isSelected, onClick, disabled }: TileProps) => {
  return (
    <motion.button
      layoutId={`tile-${value}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-14 h-14 md:w-16 md:h-16
        flex items-center justify-center
        font-mono font-bold text-2xl
        rounded-lg border-b-4 transition-all duration-200
        shadow-lg
        ${isSelected 
          ? 'bg-amber-500 border-amber-700 text-black shadow-amber-500/20 translate-y-[-2px]' 
          : 'bg-zinc-800 border-zinc-950 text-cyan-300 border-2 border-b-4 border-cyan-900 hover:border-cyan-400 hover:text-white'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}
      `}
    >
      {value}
    </motion.button>
  );
};

// --- MAIN COMPONENT ---

export const GridPuzzle = () => {
  const [currentPuzzle, setCurrentPuzzle] = useState<GridPuzzleData | null>(null);
  const [gridState, setGridState] = useState<string[][]>([]);
  const [availableTiles, setAvailableTiles] = useState<number[]>([]);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [invalidCells, setInvalidCells] = useState<Set<string>>(new Set());
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { isPaused, addScore, incrementProblemsSolved, togglePause } = useGameStore();

  useEffect(() => { loadNewPuzzle(); }, []);

  const loadNewPuzzle = () => {
    setIsSuccess(false);
    const randomPuzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
    setCurrentPuzzle(randomPuzzle);
    setGridState(randomPuzzle.layout.map(row => [...row]));
    // Ensure we create a fresh copy of the tiles array
    setAvailableTiles([...randomPuzzle.tiles]);
    setInvalidCells(new Set());
    setSelectedTile(null);
  };

  const handleCellClick = (row: number, col: number) => {
    if (isPaused || !currentPuzzle || (gridState[row][col] !== 'X' && !parseInt(gridState[row][col]))) return;
    
    // Place Tile
    if (selectedTile !== null && gridState[row][col] === 'X') {
      const newGrid = gridState.map(r => [...r]);
      newGrid[row][col] = selectedTile.toString();
      setGridState(newGrid);
      
      const tileIndex = availableTiles.indexOf(selectedTile);
      if (tileIndex !== -1) {
        const newTiles = [...availableTiles];
        newTiles.splice(tileIndex, 1);
        setAvailableTiles(newTiles);
      }
      setSelectedTile(null);
      performValidation(newGrid);
    } 
    // Remove Tile
    else if (gridState[row][col] !== 'X' && currentPuzzle.layout[row][col] === 'X') {
      const value = parseInt(gridState[row][col]);
      if (!isNaN(value)) {
        const newGrid = gridState.map(r => [...r]);
        newGrid[row][col] = 'X';
        setGridState(newGrid);
        setAvailableTiles([...availableTiles, value].sort((a,b) => a - b));
        performValidation(newGrid);
      }
    }
  };

  const handleTileClick = (tile: number) => {
    if (isPaused) return;
    setSelectedTile(selectedTile === tile ? null : tile);
  };

  const performValidation = (grid: string[][]) => {
    if (!currentPuzzle) return;
    const invalid = validateGrid(grid, currentPuzzle.layout);
    setInvalidCells(invalid);
    
    const isFull = grid.every(row => row.every(cell => cell !== 'X'));
    if (isFull && invalid.size === 0) checkCompletion(grid);
  };

  const checkCompletion = (grid: string[][]) => {
    if (!currentPuzzle) return;
    if (verifySolution(grid, currentPuzzle.solution)) {
      setIsSuccess(true);
      addScore(50);
      incrementProblemsSolved();
      setTimeout(loadNewPuzzle, 1500);
    }
  };

  if (!currentPuzzle) return <div className="text-cyan-500 animate-pulse mt-10">DECRYPTING...</div>;

  return (
    // Main Container
    <div className="relative w-full flex flex-col items-center justify-start py-4 min-h-[600px]">
      
      {/* --- BACKGROUND LAYER --- */}
      {/* Absolute positioning to fill the parent container, z-index -10 to stay behind */}
      <div className="absolute inset-0 -z-10 w-full h-full overflow-hidden">
        
        {/* LEFT IMAGE - Pushed to Left Edge */}
        <div className="absolute left-0 top-0 bottom-0 w-[40%] overflow-hidden">
             <img 
               src={GRID_BG_IMAGE} 
               alt="" 
               // Increased opacity to 0.6, removed grayscale for clarity
               className="w-full h-full object-cover opacity-60 mix-blend-luminosity scale-110 origin-left" 
             />
             <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-black" />
        </div>

        {/* RIGHT IMAGE - Pushed to Right Edge (Flipped) */}
        <div className="absolute right-0 top-0 bottom-0 w-[40%] overflow-hidden">
             <img 
               src={GRID_BG_IMAGE} 
               alt="" 
               // Increased opacity to 0.6
               className="w-full h-full object-cover opacity-60 mix-blend-luminosity scale-x-[-1] scale-110 origin-right" 
             />
             <div className="absolute inset-0 bg-gradient-to-l from-black/20 to-black" />
        </div>

        {/* Center Void - A clean dark space for the game board */}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* --- LOCAL CONTROLS --- */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-6 px-4">
         <div className="flex items-center gap-2 text-cyan-500">
            <Grid3X3 className="w-5 h-5 animate-pulse" />
            <span className="text-xs font-mono tracking-[0.2em] font-bold">GRID_LOCK_PROTOCOL</span>
         </div>
         <div className="flex gap-4">
            <button 
                onClick={(e) => {
                  e.stopPropagation();
                  loadNewPuzzle();
                }}
                className="p-2 hover:text-white text-zinc-500 transition-colors hover:bg-zinc-800 rounded"
                title="Reset Puzzle"
                type="button"
            >
                <RefreshCw className="w-4 h-4" />
            </button>
            <button 
                onClick={(e) => {
                  e.stopPropagation();
                  togglePause();
                }}
                className="flex items-center gap-2 px-3 py-1 bg-black/60 border border-cyan-900 hover:border-amber-500 text-zinc-400 hover:text-white transition-all rounded"
                type="button"
            >
                {isPaused ? <Play className="w-4 h-4 text-amber-500" /> : <Pause className="w-4 h-4" />}
                <span className="text-[10px] font-bold tracking-widest uppercase">{isPaused ? 'RESUME' : 'PAUSE'}</span>
            </button>
         </div>
      </div>

      {/* --- THE GRID --- */}
      <div className="relative p-6 md:p-8 bg-black/70 border border-cyan-500/30 rounded-xl backdrop-blur-md shadow-[0_0_40px_-10px_rgba(34,211,238,0.3)] z-10">
        {/* Decorative Corners */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-500" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-500" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500" />

        <AnimatePresence>
            {isSuccess && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 rounded-xl"
                >
                    <Unlock className="w-16 h-16 text-cyan-400 mb-4 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
                    <h3 className="text-2xl font-black text-white uppercase tracking-widest">ACCESS GRANTED</h3>
                </motion.div>
            )}
        </AnimatePresence>

        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${currentPuzzle.layout[0].length}, minmax(0, 1fr))` }}>
          {gridState.map((row, i) =>
            row.map((cell, j) => (
              <GridCell
                key={`${i}-${j}`}
                row={i} col={j}
                value={cell}
                isInput={currentPuzzle.layout[i][j] === 'X'}
                isSelected={false}
                isInvalid={invalidCells.has(`${i}-${j}`)}
                onClick={() => handleCellClick(i, j)}
              />
            ))
          )}
        </div>
      </div>

      {/* --- TILE RACK --- */}
      <div className="mt-8 w-full max-w-xl bg-black/60 border-t border-cyan-900/50 p-6 rounded-b-xl z-10 min-h-[140px]">
        <div className="flex items-center justify-center gap-2 mb-4 text-zinc-400">
            <Cpu className="w-4 h-4" />
            <span className="text-[10px] font-mono uppercase tracking-widest">Available Fragments</span>
        </div>
        
        {/* Ensure container allows wrapping and has enough height to show all tiles */}
        <div className="flex flex-wrap justify-center gap-4">
            <AnimatePresence mode="popLayout">
              {availableTiles.map((tile, index) => (
                <motion.div
                    key={`${tile}-${index}`} 
                >
                    <Tile
                      value={tile}
                      isSelected={selectedTile === tile}
                      onClick={() => handleTileClick(tile)}
                      disabled={isPaused}
                    />
                </motion.div>
              ))}
            </AnimatePresence>
            
            {availableTiles.length === 0 && !isSuccess && (
                <span className="text-cyan-900/50 font-mono text-sm py-4">-- BUFFER EMPTY --</span>
            )}
        </div>

        {selectedTile !== null && (
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }}
               className="text-center mt-4 text-amber-500 text-xs font-bold animate-pulse font-mono"
             >
               &gt;&gt; SELECT TARGET CELL
             </motion.div>
        )}
      </div>

      {/* --- PAUSE OVERLAY --- */}
      <AnimatePresence>
        {isPaused && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 bg-black/90 flex items-center justify-center rounded-xl"
            >
                <div className="text-center space-y-4">
                    <Lock className="w-12 h-12 text-zinc-600 mx-auto" />
                    <h2 className="text-2xl font-black text-white tracking-widest uppercase">Decryption Paused</h2>
                    <button 
                        onClick={togglePause}
                        className="px-6 py-2 bg-cyan-900/30 border border-cyan-500 text-cyan-400 font-bold uppercase hover:bg-cyan-500/20 transition-colors"
                    >
                        Resume
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};