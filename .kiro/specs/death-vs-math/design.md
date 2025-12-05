# Design Document

## Overview

Death vs Math is a React-based survival math game featuring three distinct game modes with progressive visual degradation. The application uses a component-based architecture with centralized state management, leveraging TypeScript for type safety, Tailwind CSS for styling, and Framer Motion for animations. The core gameplay loop involves solving mathematical problems to extend a countdown timer while experiencing increasingly intense visual effects.

The design emphasizes:
- **Separation of concerns** between game logic, UI components, and state management
- **Reusable components** for common UI patterns (timer, avatar, input fields)
- **Type-safe interfaces** for game state and puzzle data structures
- **Performance optimization** through React best practices (memoization, lazy loading)
- **Accessibility considerations** with effect toggles and keyboard navigation

## Architecture

### High-Level Structure

```
┌─────────────────────────────────────────────────┐
│              App.tsx (Router)                    │
│  - Game mode state management                    │
│  - Route between Menu/Game/GameOver              │
└─────────────────────────────────────────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
┌───────▼────────┐         ┌────────▼─────────┐
│  GameContext   │         │   UI Components   │
│  - Score       │◄────────│   - Header        │
│  - Timer       │         │   - Footer        │
│  - Haunt State │         │   - Overlays      │
└────────────────┘         └──────────────────┘
        │
        │
┌───────▼────────────────────────────────────────┐
│           Game Mode Components                  │
│  - RapidFire.tsx                               │
│  - GridPuzzle.tsx                              │
│  - Essentials.tsx                              │
└────────────────────────────────────────────────┘
```

### State Management

We'll use **Zustand** for global state management due to its simplicity and performance benefits over Context API for frequently updating values (timer, score).

**Game Store Structure:**
```typescript
interface GameState {
  score: number;
  timer: number;
  highScore: number;
  deathCount: number;
  isPlaying: boolean;
  effectsEnabled: boolean;
  
  // Actions
  addScore: (points: number) => void;
  addTime: (seconds: number) => void;
  subtractTime: (seconds: number) => void;
  endGame: () => void;
  resetGame: () => void;
  toggleEffects: () => void;
}
```

### Component Hierarchy

```
App
├── SeizureWarning (modal on first load)
├── Menu
│   ├── ModeSelector
│   └── SettingsButton
├── GameLayout
│   ├── Header
│   │   ├── ScoreDisplay
│   │   ├── LifespanTimer
│   │   └── ReaperAvatar
│   ├── GameModeContainer
│   │   ├── RapidFire
│   │   ├── GridPuzzle
│   │   └── Essentials
│   └── Footer
└── GameOverScreen
    ├── FinalScore
    ├── HighScore
    └── PlayAgainButton
```

## Components and Interfaces

### Core Components

#### 1. LifespanTimer Component

**Purpose:** Display and manage the countdown timer with visual feedback.

**Props:**
```typescript
interface LifespanTimerProps {
  time: number;
  isCritical: boolean;
}
```

**Behavior:**
- Displays time in MM:SS format
- Applies heartbeat animation when `isCritical` is true
- Uses Framer Motion for scale animation
- Renders as a progress bar with percentage fill

**Implementation Notes:**
- Timer logic handled in Zustand store with `setInterval`
- Component is purely presentational
- Critical state triggers at time < 10s

#### 2. ReaperAvatar Component

**Purpose:** Display Death avatar with mood-based animations.

**Props:**
```typescript
interface ReaperAvatarProps {
  mood: 'neutral' | 'annoyed' | 'furious';
  shouldShake: boolean;
}
```

**Mood Mapping:**
- `neutral` (score 0-10): Static SVG, no effects
- `annoyed` (score 11-20): Occasional twitch (rotate -5° to 5°), red eye glow
- `furious` (score 21+): Constant vibration, red background pulse

**Animation Strategy:**
- Use Framer Motion `animate` prop for mood transitions
- CSS keyframes for continuous vibration in furious mode
- Shake trigger uses `useShake` hook

#### 3. RapidFire Component

**Purpose:** Generate and validate arithmetic problems.

**State:**
```typescript
interface RapidFireState {
  equation: {
    operandA: number;
    operandB: number;
    operator: '+' | '-' | '*' | '/';
    answer: number;
  };
  userInput: string;
  difficulty: 1 | 2 | 3;
}
```

**Difficulty Scaling Logic:**
```typescript
const getDifficultyParams = (score: number) => {
  if (score < 11) return { max: 20, operators: ['+', '-'] };
  if (score < 21) return { max: 50, operators: ['+', '-', '*'] };
  return { max: 50, operators: ['+', '-', '*', '/'], allowNegative: true };
};
```

**Validation:**
- Division problems ensure integer results (B is factor of A)
- Auto-focus input field after each submission
- Trigger score/timer updates via Zustand actions

#### 4. GridPuzzle Component

**Purpose:** Render and validate crossword-style math grids.

**Data Structure:**
```typescript
interface GridCell {
  type: 'fixed' | 'input' | 'operator';
  value: string | null;
  row: number;
  col: number;
  isValid?: boolean;
}

interface GridPuzzle {
  id: string;
  size: 4 | 5;
  cells: GridCell[][];
  availableTiles: number[];
  solution: number[][];
}
```

**Validation Logic:**
- Evaluate each row left-to-right using operator precedence
- Evaluate each column top-to-bottom
- Mark invalid rows/columns with red border
- Check completion when all input cells are filled

**Pre-validated Puzzles:**
- Store 10+ puzzle configurations in `puzzles.json`
- Shuffle tile order for variety
- Ensure each puzzle has exactly one solution

#### 5. Essentials Component

**Purpose:** Present number theory challenges.

**Question Types:**
```typescript
type QuestionType = 'lcm' | 'gcd' | 'prime';

interface EssentialsQuestion {
  type: QuestionType;
  numbers: number[];
  answer: number | number[];
}
```

**Validation Functions:**
```typescript
const validateLCM = (input: number, a: number, b: number): boolean => {
  // Calculate LCM and compare
};

const validateGCD = (input: number, a: number, b: number): boolean => {
  // Calculate GCD and compare
};

const validatePrimeFactorization = (input: string, n: number): boolean => {
  // Parse input, sort, compare with calculated prime factors
  const userFactors = input.split(' ').map(Number).sort((a, b) => a - b);
  const correctFactors = getPrimeFactors(n).sort((a, b) => a - b);
  return arraysEqual(userFactors, correctFactors);
};
```

### Utility Hooks

#### useShake Hook

**Purpose:** Trigger transient screen shake effects.

**Implementation:**
```typescript
const useShake = () => {
  const [isShaking, setIsShaking] = useState(false);
  const effectsEnabled = useGameStore(state => state.effectsEnabled);
  
  const trigger = (intensity: number = 2) => {
    if (!effectsEnabled) return;
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);
  };
  
  const shakeClass = isShaking ? 'animate-shake' : '';
  return { trigger, shakeClass };
};
```

**CSS Animation:**
```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-2px); }
  75% { transform: translateX(2px); }
}
```

#### useTimer Hook

**Purpose:** Manage countdown timer with interval.

**Implementation:**
```typescript
const useTimer = () => {
  const { timer, subtractTime, endGame } = useGameStore();
  
  useEffect(() => {
    if (timer <= 0) {
      endGame();
      return;
    }
    
    const interval = setInterval(() => {
      subtractTime(1);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [timer]);
};
```

## Data Models

### Game State Model

```typescript
interface GameState {
  score: number;
  timer: number;
  highScore: number;
  deathCount: number;
  isPlaying: boolean;
  currentMode: 'menu' | 'rapid' | 'grid' | 'essentials' | 'gameover';
  effectsEnabled: boolean;
}
```

### Persistence Model

```typescript
interface PersistedData {
  highScore: number;
  deathCount: number;
  effectsEnabled: boolean;
}

const STORAGE_KEY = 'death-vs-math-data';

const saveToStorage = (data: PersistedData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage unavailable');
  }
};

const loadFromStorage = (): PersistedData | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};
```

### Grid Puzzle Model

```typescript
interface GridPuzzleData {
  id: string;
  size: 4 | 5;
  layout: string[][]; // 2D array with numbers, operators, or 'X' for input cells
  tiles: number[];
  solution: Record<string, number>; // Map of "row-col" to correct number
}

// Example puzzle
const examplePuzzle: GridPuzzleData = {
  id: "puzzle-001",
  size: 4,
  layout: [
    ["8", "×", "X", "=", "56"],
    ["÷", "", "÷", "", ""],
    ["X", "×", "2", "=", "14"],
    ["=", "", "=", "", ""],
    ["4", "", "X", "", ""]
  ],
  tiles: [7, 2, 7],
  solution: { "0-2": 7, "2-0": 7, "4-2": 2 }
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to eliminate redundancy:

- **Score/Timer updates (1.2, 1.3, 3.4, 3.5, 4.4)**: All test that game state changes are reflected correctly. Consolidated into properties about state update correctness.
- **Avatar mood mapping (5.1, 5.2, 5.3)**: All test the same score-to-mood mapping logic. Combined into one property.
- **Effect disabling (6.5, 9.3, 9.4)**: All test accessibility mode. Combined into one comprehensive property.
- **Grid validation (2.3, 2.4)**: Row and column validation use the same logic. Combined into one property.
- **Persistence (7.1, 7.3, 9.5)**: Multiple localStorage round-trip tests. Consolidated where appropriate.

### Correctness Properties

#### Property 1: Equation generation validity
*For any* generated arithmetic equation in Rapid Fire mode, the equation must contain exactly two integer operands and one operator from the valid set [+, -, *, /], and division operations must produce integer results.
**Validates: Requirements 1.1**

#### Property 2: Correct answer rewards
*For any* correct answer submission in any game mode, the score must increase by the mode-specific point value and the timer must increase by the mode-specific time bonus.
**Validates: Requirements 1.2, 3.4**

#### Property 3: Incorrect answer penalties
*For any* incorrect answer submission in any game mode, the timer must decrease by the mode-specific penalty value and the score must remain unchanged.
**Validates: Requirements 1.3, 3.5**

#### Property 4: Timer countdown consistency
*For any* active game session, the timer must decrease by exactly 1 second per elapsed second while the game is in progress.
**Validates: Requirements 4.2**

#### Property 5: Timer non-negativity
*For any* timer modification operation that would result in a negative value, the timer must be clamped to 0 and the game over state must be triggered immediately.
**Validates: Requirements 4.5**

#### Property 6: Grid tile placement
*For any* valid number tile and empty grid cell combination, placing the tile must update the grid state to contain that number in the specified cell.
**Validates: Requirements 2.2**

#### Property 7: Grid equation validation
*For any* grid state with filled cells, all complete rows and columns must be validated according to mathematical operator precedence, and invalid rows/columns must be marked with visual indicators.
**Validates: Requirements 2.3, 2.4, 2.5**

#### Property 8: Grid completion detection
*For any* grid puzzle where all input cells are filled with valid numbers that satisfy all row and column equations, the score must increase by exactly 50 points.
**Validates: Requirements 2.6**

#### Property 9: LCM/GCD validation correctness
*For any* LCM or GCD question with given numbers, the validation function must accept the mathematically correct answer and reject all incorrect answers.
**Validates: Requirements 3.2**

#### Property 10: Prime factorization order independence
*For any* prime factorization question, the validation must accept any permutation of the correct prime factors, ensuring that input order does not affect validity.
**Validates: Requirements 3.3**

#### Property 11: Avatar mood mapping
*For any* score value, the Death Avatar mood must be 'neutral' for scores 0-10, 'annoyed' for scores 11-20, and 'furious' for scores above 20.
**Validates: Requirements 5.1, 5.2, 5.3**

#### Property 12: Correct answer shake trigger
*For any* correct answer submission, a shake animation must be triggered on both the Death Avatar and the screen (unless accessibility mode is enabled).
**Validates: Requirements 5.4, 6.3**

#### Property 13: Accessibility mode effect suppression
*For any* visual effect trigger (shake, flash, filter) when accessibility mode is enabled, the effect must not be applied or rendered.
**Validates: Requirements 6.5, 9.3, 9.4**

#### Property 14: High score persistence
*For any* game ending where the final score exceeds the stored high score, the new high score must be saved to localStorage and must be retrievable on the next game session.
**Validates: Requirements 7.1, 7.3**

#### Property 15: Death count increment
*For any* game ending, the death count must increase by exactly 1 and the updated value must persist in localStorage.
**Validates: Requirements 7.2**

#### Property 16: Accessibility preference persistence
*For any* change to the accessibility mode toggle, the preference must be saved to localStorage and must be restored when the application reloads.
**Validates: Requirements 9.5**

#### Property 17: Mode initialization
*For any* game mode selection from the menu, the selected mode must initialize with appropriate starting conditions (correct UI, timer at 30s, score at 0).
**Validates: Requirements 8.2**

#### Property 18: Menu reset behavior
*For any* return to main menu from an active game, the score and timer must be reset to their initial values (0 and 30 respectively).
**Validates: Requirements 8.4**

#### Property 19: Grid puzzle immutability
*For any* loaded grid puzzle, all cells marked as 'fixed' must remain immutable throughout the game session and cannot be modified by player actions.
**Validates: Requirements 10.2**

#### Property 20: Grid tile sufficiency
*For any* grid puzzle, the number of available tiles must exactly equal the number of empty input cells in the grid.
**Validates: Requirements 10.4**

#### Property 21: Grid solution verification
*For any* completed grid puzzle, the player's solution must be validated against the pre-defined correct solution for that puzzle.
**Validates: Requirements 10.5**

## Error Handling

### Timer Race Conditions

**Problem:** Simultaneous timer updates from countdown interval and user actions can cause state inconsistencies.

**Solution:**
- Use Zustand's atomic state updates
- Implement timer modifications as state transitions, not direct mutations
- Clamp timer to [0, MAX_TIME] range on every update
- Clear interval immediately when timer reaches 0

```typescript
const addTime = (seconds: number) => {
  set((state) => ({
    timer: Math.min(state.timer + seconds, MAX_TIME)
  }));
};

const subtractTime = (seconds: number) => {
  set((state) => {
    const newTime = Math.max(state.timer - seconds, 0);
    if (newTime === 0) {
      // Trigger game over
      return { timer: 0, isPlaying: false };
    }
    return { timer: newTime };
  });
};
```

### LocalStorage Failures

**Problem:** localStorage may be unavailable (private browsing, quota exceeded, disabled).

**Solution:**
- Wrap all localStorage operations in try-catch blocks
- Provide fallback in-memory storage
- Display warning to user if persistence fails
- Continue game functionality without persistence

```typescript
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      console.warn('localStorage unavailable');
      return null;
    }
  },
  setItem: (key: string, value: string): boolean => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      console.warn('localStorage unavailable');
      return false;
    }
  }
};
```

### Grid Validation Edge Cases

**Problem:** Incomplete grids or malformed equations can cause validation errors.

**Solution:**
- Only validate complete rows/columns (no empty cells)
- Handle division by zero gracefully
- Use safe evaluation (no `eval()`, manual parsing)
- Validate puzzle data structure on load

```typescript
const evaluateExpression = (tokens: string[]): number | null => {
  try {
    // Manual parsing with operator precedence
    // Return null if incomplete or invalid
  } catch {
    return null;
  }
};
```

### Division by Zero in Rapid Fire

**Problem:** Random equation generation might create division by zero.

**Solution:**
- For division operations, ensure divisor is non-zero
- Ensure dividend is evenly divisible by divisor (integer results only)
- Regenerate equation if constraints not met

```typescript
const generateDivisionProblem = (): Equation => {
  const divisor = randomInt(2, 12); // Never 0 or 1
  const quotient = randomInt(1, 10);
  const dividend = divisor * quotient;
  return { a: dividend, b: divisor, op: '/', answer: quotient };
};
```

### Prime Factorization Input Parsing

**Problem:** User input may contain invalid characters, extra spaces, or non-numeric values.

**Solution:**
- Sanitize input: trim, split on whitespace, filter empty strings
- Validate each token is a positive integer
- Sort both user input and correct answer before comparison
- Provide clear error messages for invalid input

```typescript
const parsePrimeInput = (input: string): number[] | null => {
  const tokens = input.trim().split(/\s+/).filter(s => s.length > 0);
  const numbers = tokens.map(Number);
  
  if (numbers.some(n => !Number.isInteger(n) || n < 2)) {
    return null; // Invalid input
  }
  
  return numbers.sort((a, b) => a - b);
};
```

## Testing Strategy

### Unit Testing

We'll use **Vitest** for unit testing due to its speed and Vite integration.

**Unit Test Coverage:**
- **Utility functions**: Math operations (LCM, GCD, prime factorization)
- **Validation logic**: Equation validation, grid validation, input parsing
- **State management**: Zustand store actions and selectors
- **Component rendering**: Basic rendering tests for key components
- **Edge cases**: Empty inputs, boundary values, localStorage failures

**Example Unit Tests:**
```typescript
describe('Prime Factorization', () => {
  it('should calculate prime factors of 12', () => {
    expect(getPrimeFactors(12)).toEqual([2, 2, 3]);
  });
  
  it('should handle prime numbers', () => {
    expect(getPrimeFactors(7)).toEqual([7]);
  });
  
  it('should handle 1', () => {
    expect(getPrimeFactors(1)).toEqual([]);
  });
});

describe('Grid Validation', () => {
  it('should validate correct row equation', () => {
    const row = ['8', '×', '7', '=', '56'];
    expect(validateRow(row)).toBe(true);
  });
  
  it('should reject incorrect row equation', () => {
    const row = ['8', '×', '7', '=', '55'];
    expect(validateRow(row)).toBe(false);
  });
});
```

### Property-Based Testing

We'll use **fast-check** for property-based testing in TypeScript.

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with format: `**Feature: death-vs-math, Property {number}: {property_text}**`
- Tests co-located with implementation files

**Property Test Examples:**

```typescript
import fc from 'fast-check';

describe('Property Tests', () => {
  it('Property 1: Equation generation validity', () => {
    /**
     * Feature: death-vs-math, Property 1: Equation generation validity
     * For any generated arithmetic equation in Rapid Fire mode, 
     * the equation must contain exactly two integer operands and 
     * one operator from the valid set [+, -, *, /]
     */
    fc.assert(
      fc.property(fc.nat(), (seed) => {
        const equation = generateEquation(seed);
        expect(Number.isInteger(equation.a)).toBe(true);
        expect(Number.isInteger(equation.b)).toBe(true);
        expect(['+', '-', '*', '/'].includes(equation.op)).toBe(true);
        if (equation.op === '/') {
          expect(equation.a % equation.b).toBe(0); // Integer result
        }
      }),
      { numRuns: 100 }
    );
  });

  it('Property 10: Prime factorization order independence', () => {
    /**
     * Feature: death-vs-math, Property 10: Prime factorization order independence
     * For any prime factorization question, the validation must accept 
     * any permutation of the correct prime factors
     */
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 100 }),
        (n) => {
          const correctFactors = getPrimeFactors(n);
          const shuffled = [...correctFactors].sort(() => Math.random() - 0.5);
          const input = shuffled.join(' ');
          expect(validatePrimeFactorization(input, n)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property 13: Accessibility mode effect suppression', () => {
    /**
     * Feature: death-vs-math, Property 13: Accessibility mode effect suppression
     * For any visual effect trigger when accessibility mode is enabled, 
     * the effect must not be applied
     */
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.constantFrom('shake', 'flash', 'filter'),
        (effectsEnabled, effectType) => {
          const store = createGameStore({ effectsEnabled });
          const shouldApply = store.getState().shouldApplyEffect(effectType);
          expect(shouldApply).toBe(effectsEnabled);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Testing

**Scope:**
- Full game flow: menu → mode selection → gameplay → game over
- Timer countdown with user interactions
- Score/timer updates across multiple answers
- LocalStorage persistence across page reloads

**Tools:**
- **React Testing Library** for component integration
- **Mock timers** (vi.useFakeTimers) for timer testing

### End-to-End Testing

**Out of Scope:** Full E2E testing with Playwright/Cypress is not required for MVP. Focus on unit and property tests for core logic.

## Performance Considerations

### Optimization Strategies

1. **Memoization:**
   - Use `React.memo` for pure presentational components (ScoreDisplay, Timer)
   - Use `useMemo` for expensive calculations (grid validation)
   - Use `useCallback` for event handlers passed to child components

2. **Lazy Loading:**
   - Code-split game modes with `React.lazy`
   - Load puzzle data asynchronously
   - Defer non-critical animations

3. **Animation Performance:**
   - Use CSS transforms (not position properties) for animations
   - Leverage `will-change` CSS property for frequently animated elements
   - Use `requestAnimationFrame` for custom animations
   - Disable animations when tab is not visible

4. **State Updates:**
   - Batch related state updates
   - Avoid unnecessary re-renders with Zustand selectors
   - Use shallow equality checks for object/array state

### Performance Targets

- **Initial Load:** < 2 seconds on 3G connection
- **Time to Interactive:** < 3 seconds
- **Frame Rate:** 60 FPS for animations (even with effects enabled)
- **Memory:** < 50MB heap size during gameplay

## Accessibility

### WCAG Compliance

**Level A Requirements:**
- Keyboard navigation for all interactive elements
- Focus indicators on all focusable elements
- Alt text for Death Avatar SVGs
- Sufficient color contrast (4.5:1 for text)

**Level AA Requirements:**
- Seizure warning on first load
- "Disable Effects" toggle prominently available
- No content flashing more than 3 times per second
- Resizable text up to 200% without loss of functionality

### Keyboard Navigation

- **Tab:** Navigate between interactive elements
- **Enter/Space:** Activate buttons, submit answers
- **Escape:** Return to menu, close modals
- **Arrow Keys:** Navigate grid cells (Grid mode)

### Screen Reader Support

- Use semantic HTML (`<button>`, `<input>`, `<main>`)
- ARIA labels for icon-only buttons
- Live regions for score/timer updates
- Descriptive labels for game modes

## Deployment Considerations

### Build Configuration

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2015',
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'animation': ['framer-motion'],
        },
      },
    },
  },
});
```

### Environment Variables

- `VITE_MAX_TIME`: Maximum timer value (default: 300)
- `VITE_INITIAL_TIME`: Starting timer value (default: 30)
- `VITE_ENABLE_SOUND`: Enable sound effects (default: false for MVP)

### Browser Support

- **Target:** Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- **Polyfills:** None required (ES2015+ features only)
- **Fallbacks:** localStorage unavailable, reduced motion preference

## Future Enhancements

### Post-MVP Features

1. **Sound System:**
   - Correct/incorrect answer sounds
   - Background ambience
   - Volume controls

2. **Additional Game Modes:**
   - Timed challenges
   - Endless mode
   - Multiplayer (competitive)

3. **Progression System:**
   - Unlockable avatars
   - Achievement badges
   - Difficulty presets

4. **Analytics:**
   - Track accuracy rates
   - Average solve times
   - Most missed problem types

5. **Procedural Grid Generation:**
   - Algorithm to generate valid grids
   - Difficulty scaling
   - Infinite unique puzzles

## Technical Debt and Trade-offs

### Known Limitations

1. **Pre-validated Grids Only:** MVP uses static puzzle data instead of procedural generation to avoid validation complexity during development.

2. **No Sound:** Audio system deferred to post-MVP to focus on core gameplay mechanics.

3. **Limited Browser Support:** No polyfills for older browsers to reduce bundle size.

4. **In-Memory Fallback:** If localStorage fails, data is lost on page refresh (acceptable for MVP).

### Mitigation Strategies

- Document all static puzzle data with validation scripts
- Design audio system architecture for easy future integration
- Monitor browser usage analytics to inform polyfill decisions
- Consider server-side persistence for post-MVP

## Conclusion

This design provides a comprehensive blueprint for implementing Death vs Math with a focus on correctness, performance, and accessibility. The property-based testing approach ensures mathematical operations are validated across a wide range of inputs, while the component architecture supports maintainability and future enhancements.

Key design decisions:
- **Zustand for state management:** Simple, performant, and type-safe
- **Pre-validated puzzles:** Reduces complexity and ensures quality
- **Accessibility-first:** Effects can be disabled, keyboard navigation supported
- **Property-based testing:** Validates correctness across input space
- **Modular architecture:** Easy to extend with new game modes

The implementation plan will break down these components into discrete, testable tasks that build incrementally toward a complete, polished game experience.
