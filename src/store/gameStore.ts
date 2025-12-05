import { create } from 'zustand';

// Safe localStorage wrapper to handle unavailability
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage unavailable:', e);
      return null;
    }
  },
  setItem: (key: string, value: string): boolean => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      console.warn('localStorage unavailable:', e);
      return false;
    }
  },
};

const STORAGE_KEY = 'death-vs-math-data';

// Persisted data interface
interface PersistedData {
  highScores: {
    rapid: number;
    grid: number;
    essentials: number;
  };
  timeLimitSettings: {
    rapid: number;
    grid: number;
    essentials: number;
  };
  effectsEnabled: boolean;
  audioEnabled: boolean;
}

// Load persisted data from localStorage
const loadFromStorage = (): PersistedData => {
  const data = safeLocalStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      // Ensure all required properties exist with defaults
      return {
        highScores: parsed.highScores || { rapid: 0, grid: 0, essentials: 0 },
        timeLimitSettings: parsed.timeLimitSettings || { rapid: 30, grid: 30, essentials: 30 },
        effectsEnabled: parsed.effectsEnabled !== undefined ? parsed.effectsEnabled : true,
        audioEnabled: parsed.audioEnabled !== undefined ? parsed.audioEnabled : true,
      };
    } catch (e) {
      console.warn('Failed to parse localStorage data:', e);
    }
  }
  return {
    highScores: { rapid: 0, grid: 0, essentials: 0 },
    timeLimitSettings: { rapid: 30, grid: 30, essentials: 30 },
    effectsEnabled: true,
    audioEnabled: true,
  };
};

// Save persisted data to localStorage
const saveToStorage = (data: PersistedData): void => {
  safeLocalStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// Game mode type
type GameMode = 'menu' | 'rapid' | 'grid' | 'essentials' | 'gameover';

// Game state interface
interface GameState {
  score: number;
  timer: number;
  lives: number;
  timeLimit: number;
  timeLimitSettings: {
    rapid: number;
    grid: number;
    essentials: number;
  };
  highScores: {
    rapid: number;
    grid: number;
    essentials: number;
  };
  isPlaying: boolean;
  isPaused: boolean;
  effectsEnabled: boolean;
  audioEnabled: boolean;
  currentMode: GameMode;
  startTime: number | null;
  problemsSolved: number;

  // Actions
  addScore: (points: number) => void;
  addTime: (seconds: number) => void;
  subtractTime: (seconds: number) => void;
  loseLife: () => void;
  resetLives: () => void;
  setTimeLimit: (mode: 'rapid' | 'grid' | 'essentials', seconds: number) => void;
  updateHighScore: (mode: 'rapid' | 'grid' | 'essentials', ppm: number) => void;
  togglePause: () => void;
  startGame: (mode: 'rapid' | 'grid' | 'essentials') => void;
  endGame: () => void;
  resetGame: () => void;
  toggleEffects: () => void;
  toggleAudio: () => void;
  setMode: (mode: GameMode) => void;
  incrementProblemsSolved: () => void;
}

const MAX_TIME = 300; // Maximum timer value (5 minutes)
const INITIAL_LIVES = 3; // Starting lives

export const useGameStore = create<GameState>((set, get) => {
  // Load persisted data on initialization
  const persisted = loadFromStorage();

  return {
    // Initial state
    score: 0,
    timer: 30,
    lives: INITIAL_LIVES,
    timeLimit: 30,
    timeLimitSettings: persisted.timeLimitSettings,
    highScores: persisted.highScores,
    isPlaying: false,
    isPaused: false,
    effectsEnabled: persisted.effectsEnabled,
    audioEnabled: persisted.audioEnabled,
    currentMode: 'menu',
    startTime: null,
    problemsSolved: 0,

    // Add points to score
    addScore: (points: number) => {
      set((state) => ({
        score: state.score + points,
      }));
    },

    // Add time to timer (clamped to MAX_TIME)
    addTime: (seconds: number) => {
      set((state) => ({
        timer: Math.min(state.timer + seconds, MAX_TIME),
      }));
    },

    // Subtract time from timer (clamped to 0, triggers game over if reaches 0)
    subtractTime: (seconds: number) => {
      set((state) => {
        const newTime = Math.max(state.timer - seconds, 0);
        if (newTime === 0 && state.isPlaying) {
          // Trigger game over when timer reaches 0
          get().endGame();
          return { timer: 0 };
        }
        return { timer: newTime };
      });
    },

    // Lose a life
    loseLife: () => {
      set((state) => {
        const newLives = Math.max(state.lives - 1, 0);
        if (newLives === 0 && state.isPlaying) {
          // Trigger game over when all lives are lost
          setTimeout(() => get().endGame(), 800); // Delay for animation
          return { lives: newLives };
        }
        return { lives: newLives };
      });
    },

    // Reset lives to initial value
    resetLives: () => {
      set({ lives: INITIAL_LIVES });
    },

    // Set time limit for a specific mode
    setTimeLimit: (mode: 'rapid' | 'grid' | 'essentials', seconds: number) => {
      set((state) => {
        const newSettings = {
          ...state.timeLimitSettings,
          [mode]: seconds,
        };

        console.log(`Setting time limit for ${mode} to ${seconds}s`);
        console.log('New settings:', newSettings);

        // Save to localStorage
        saveToStorage({
          highScores: state.highScores,
          timeLimitSettings: newSettings,
          effectsEnabled: state.effectsEnabled,
          audioEnabled: state.audioEnabled,
        });

        return {
          timeLimitSettings: newSettings,
        };
      });
    },

    // Update high score for a specific mode
    updateHighScore: (mode: 'rapid' | 'grid' | 'essentials', ppm: number) => {
      set((state) => {
        const currentHighScore = state.highScores[mode];
        if (ppm > currentHighScore) {
          const newHighScores = {
            ...state.highScores,
            [mode]: ppm,
          };

          // Save to localStorage
          saveToStorage({
            highScores: newHighScores,
            timeLimitSettings: state.timeLimitSettings,
            effectsEnabled: state.effectsEnabled,
            audioEnabled: state.audioEnabled,
          });

          return {
            highScores: newHighScores,
          };
        }
        return {};
      });
    },

    // Toggle pause state
    togglePause: () => {
      set((state) => {
        // Only allow pause during active gameplay
        if (state.isPlaying && state.currentMode !== 'menu' && state.currentMode !== 'gameover') {
          return { isPaused: !state.isPaused };
        }
        return {};
      });
    },

    // Start a new game
    startGame: (mode: 'rapid' | 'grid' | 'essentials') => {
      set((state) => {
        const timeLimit = state.timeLimitSettings[mode];
        console.log(`Starting ${mode} with time limit: ${timeLimit}s`);
        console.log('All time limits:', state.timeLimitSettings);
        return {
          currentMode: mode,
          isPlaying: true,
          isPaused: false,
          timer: timeLimit,
          timeLimit,
          score: 0,
          lives: INITIAL_LIVES,
          startTime: Date.now(),
          problemsSolved: 0,
        };
      });
    },

    // End the game
    endGame: () => {
      const state = get();
      
      // Calculate PPM
      const elapsedSeconds = state.startTime 
        ? Math.max(1, Math.floor((Date.now() - state.startTime) / 1000))
        : state.timeLimit;
      const ppm = state.problemsSolved > 0 
        ? Math.round(state.problemsSolved / (elapsedSeconds / 60))
        : 0;

      // Update high score if applicable
      if (state.currentMode === 'rapid' || state.currentMode === 'grid' || state.currentMode === 'essentials') {
        state.updateHighScore(state.currentMode, ppm);
      }

      set({
        isPlaying: false,
        isPaused: false,
        currentMode: 'gameover',
      });
    },

    // Reset game to initial state
    resetGame: () => {
      set({
        score: 0,
        timer: 30,
        lives: INITIAL_LIVES,
        isPlaying: false,
        isPaused: false,
        currentMode: 'menu',
        startTime: null,
        problemsSolved: 0,
      });
    },

    // Toggle effects on/off
    toggleEffects: () => {
      set((state) => {
        const newEffectsEnabled = !state.effectsEnabled;

        // Save to localStorage
        saveToStorage({
          highScores: state.highScores,
          timeLimitSettings: state.timeLimitSettings,
          effectsEnabled: newEffectsEnabled,
          audioEnabled: state.audioEnabled,
        });

        return {
          effectsEnabled: newEffectsEnabled,
        };
      });
    },

    // Toggle audio on/off
    toggleAudio: () => {
      set((state) => {
        const newAudioEnabled = !state.audioEnabled;

        // Save to localStorage
        saveToStorage({
          highScores: state.highScores,
          timeLimitSettings: state.timeLimitSettings,
          effectsEnabled: state.effectsEnabled,
          audioEnabled: newAudioEnabled,
        });

        return {
          audioEnabled: newAudioEnabled,
        };
      });
    },

    // Set current game mode
    setMode: (mode: GameMode) => {
      set({
        currentMode: mode,
        isPlaying: mode !== 'menu' && mode !== 'gameover',
      });
    },

    // Increment problems solved counter
    incrementProblemsSolved: () => {
      set((state) => ({
        problemsSolved: state.problemsSolved + 1,
      }));
    },
  };
});
