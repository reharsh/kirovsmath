# Design Document

## Overview

This design document outlines the architectural changes and implementation details for enhancing the Death vs Math game with improved functionality including time-based settings, PPM scoring, lives system, visual feedback, and proper pause mechanics. The improvements will be implemented across the Menu, GameLayout, and individual game mode components while maintaining the existing dark, cyberpunk aesthetic.

## Architecture

### Component Hierarchy

```
App
├── Menu (with time settings & PPM display)
├── GameLayout (with lives, timer, pause support)
│   ├── RapidFire
│   ├── GridPuzzle
│   └── Essentials
└── GameOverScreen (with PPM calculation)
```

### State Management

The application uses Zustand for global state management. The following additions will be made to the game store:

**New State Properties:**
- `lives: number` - Current remaining lives (0-3)
- `timeLimit: number` - Selected time limit in seconds
- `timeLimitSettings: Record<GameMode, number>` - Per-mode time limit preferences
- `highScores: Record<GameMode, number>` - Per-mode PPM high scores
- `isPaused: boolean` - Global pause state
- `startTime: number | null` - Game start timestamp for PPM calculation

**Modified State Properties:**
- `timer` - Will be initialized from `timeLimit` instead of hardcoded value
- `isPlaying` - Will respect pause state

### Data Persistence

LocalStorage will store:
```typescript
interface PersistedGameData {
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
}
```

## Components and Interfaces

### 1. Enhanced Game Store

```typescript
interface GameState {
  // Existing
  score: number;
  timer: number;
  effectsEnabled: boolean;
  currentMode: GameMode;
  isPlaying: boolean;
  
  // New
  lives: number;
  timeLimit: number;
  timeLimitSettings: Record<GameMode, number>;
  highScores: Record<GameMode, number>;
  isPaused: boolean;
  startTime: number | null;
  problemsSolved: number;
  
  // Actions
  addScore: (points: number) => void;
  subtractTime: (seconds: number) => void;
  loseLife: () => void;
  resetLives: () => void;
  setTimeLimit: (mode: GameMode, seconds: number) => void;
  updateHighScore: (mode: GameMode, ppm: number) => void;
  togglePause: () => void;
  startGame: (mode: GameMode) => void;
  endGame: () => void;
  incrementProblemsSolved: () => void;
}
```

### 2. Menu Component Updates

**New Sub-Components:**
- `TimeLimitSelector` - Displays time options (15s, 30s, 1m, 2m) for each mode
- `PPMDisplay` - Shows high score PPM at bottom of mode card

**Interface:**
```typescript
interface TimeLimitOption {
  label: string;
  seconds: number;
}

const TIME_OPTIONS: TimeLimitOption[] = [
  { label: '15s', seconds: 15 },
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 }
];
```

### 3. GameLayout Component Updates

**New Sub-Components:**
- `LivesDisplay` - Shows 3 Kiro icons with shake/explode animations
- `FloatingScoreAnimation` - Displays +points animation
- `MenuButton` - Icon-only button on left side

**Header Layout:**
```
[Menu Icon] [Life1] [Life2] [Life3] ................ [Score]
```

**Life Icon States:**
- Active: Full opacity Kiro icon
- Shaking: CSS shake animation triggered
- Exploding: Fade to explode.png then remove
- Gone: Not rendered

### 4. Timer Hook Enhancement

```typescript
interface UseTimerOptions {
  isPaused: boolean;
  onTimeExpired: () => void;
}

export const useTimer = (options: UseTimerOptions) => {
  // Respects pause state
  // Triggers callback at 00:00
}
```

### 5. Game Mode Components Updates

Each game mode (RapidFire, GridPuzzle, Essentials) will:
- Remove local `isPaused` state in favor of global state
- Call `incrementProblemsSolved()` on correct answers
- Call `loseLife()` on incorrect answers
- Remove local pause UI (handled by GameLayout)

## Data Models

### PPM Calculation

```typescript
function calculatePPM(problemsSolved: number, elapsedSeconds: number): number {
  if (elapsedSeconds === 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.round(problemsSolved / minutes);
}
```

### Life State

```typescript
interface LifeState {
  id: number;
  status: 'active' | 'shaking' | 'exploding' | 'gone';
}
```

### Animation Timing

```typescript
const ANIMATION_TIMINGS = {
  SHAKE_DURATION: 500,      // ms
  EXPLODE_DURATION: 300,    // ms
  FLOAT_DURATION: 1000,     // ms
  FLOAT_DISTANCE: 50,       // px
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Time limit persistence
*For any* game mode and time limit selection, after persisting and reloading the application, the stored time limit should match the selected value.
**Validates: Requirements 1.2**

### Property 2: Timer initialization matches selection
*For any* selected time limit and game mode, when starting a game, the initial timer value should equal the selected time limit.
**Validates: Requirements 1.3**

### Property 3: UI reflects persisted time limit
*For any* previously selected time limit, when returning to the menu, the UI should display that time limit as the active option.
**Validates: Requirements 1.4**

### Property 4: PPM calculation correctness
*For any* number of problems solved and elapsed time in seconds, the calculated PPM should equal `Math.round(problemsSolved / (elapsedSeconds / 60))`.
**Validates: Requirements 2.1**

### Property 5: High score updates when exceeded
*For any* game mode, if the calculated PPM exceeds the stored high score, then after the game ends the persisted high score should equal the new PPM.
**Validates: Requirements 2.2**

### Property 6: Header visibility across modes
*For any* active game mode (Rapid Fire, Grid Lock, or Essentials), the Game Layout header should be rendered and visible.
**Validates: Requirements 3.1**

### Property 7: Footer visibility across modes
*For any* active game mode (Rapid Fire, Grid Lock, or Essentials), the Game Layout footer should be rendered and visible.
**Validates: Requirements 3.2**

### Property 8: No layout overlap
*For any* game content rendered, the computed positions of header, footer, and content should not overlap.
**Validates: Requirements 3.3**

### Property 9: Responsive visibility
*For any* viewport size within reasonable bounds (320px to 2560px width), the header and footer should remain visible.
**Validates: Requirements 3.4**

### Property 10: Floating animation displays points
*For any* correct answer with point value, the floating animation should display text containing "+" followed by the point value.
**Validates: Requirements 4.1**

### Property 11: Animation positioned near score
*For any* floating animation instance, its initial position should be within 100px of the score display element.
**Validates: Requirements 4.2**

### Property 12: Animation moves upward and fades
*For any* floating animation, its transform Y value should decrease (move up) and opacity should decrease over time.
**Validates: Requirements 4.3**

### Property 13: Animation cleanup
*For any* floating animation, after the animation duration elapses, the animation element should not exist in the DOM.
**Validates: Requirements 4.4**

### Property 14: Timer expiration triggers game over
*For any* game session, when the timer reaches 0, the game state should transition to game over.
**Validates: Requirements 5.1**

### Property 15: Game over displays screen
*For any* game over triggered by time expiration, the Game Over Screen component should be rendered.
**Validates: Requirements 5.2**

### Property 16: Game over blocks submissions
*For any* game in game over state, attempting to submit an answer should have no effect on score or game state.
**Validates: Requirements 5.3**

### Property 17: Game over shows final stats
*For any* game over screen, the rendered output should contain both the final score and calculated PPM values.
**Validates: Requirements 5.4**

### Property 18: Incorrect answer triggers shake
*For any* incorrect answer submission, a shake animation should be triggered on one of the remaining life icons.
**Validates: Requirements 6.2**

### Property 19: Shake followed by explosion
*For any* shake animation that completes, an explosion effect should immediately follow on the same life icon.
**Validates: Requirements 6.3**

### Property 20: Explosion removes life
*For any* explosion effect that completes, the corresponding life icon should be removed from the rendered output.
**Validates: Requirements 6.4**

### Property 21: Menu button on left
*For any* Game Layout header render, the menu button should have a computed position on the left side (x-coordinate less than center).
**Validates: Requirements 7.1**

### Property 22: Menu button is icon-only
*For any* Game Layout header render, the menu button should not contain text content, only an icon element.
**Validates: Requirements 7.2**

### Property 23: Score on right
*For any* Game Layout header render, the score display should have a computed position on the right side (x-coordinate greater than center).
**Validates: Requirements 7.3**

### Property 24: Lives in center
*For any* Game Layout header render, the life icons container should be positioned between the menu button and score display.
**Validates: Requirements 7.4**

### Property 25: Pause stops timer
*For any* timer value, when pause is activated, the timer value should not change for the duration of the pause.
**Validates: Requirements 8.1, 8.2**

### Property 26: Unpause resumes from paused value
*For any* paused timer value, when unpausing, the timer should resume counting down from that exact value.
**Validates: Requirements 8.3**

### Property 27: Pause blocks submissions
*For any* paused game state, attempting to submit an answer should not modify score, lives, or timer.
**Validates: Requirements 8.4**

## Error Handling

### Timer Edge Cases
- Timer at 0: Prevent negative values, trigger game over immediately
- Timer overflow: Clamp maximum time to prevent display issues
- Invalid time selections: Validate and default to 30s if corrupted

### Lives System
- Concurrent life loss: Queue animations to prevent visual conflicts
- Life count below 0: Clamp to 0 and trigger game over
- Animation interruption: Complete current animation before starting next

### Storage Failures
- LocalStorage unavailable: Fall back to in-memory state, warn user
- Corrupted data: Reset to defaults, log error
- Quota exceeded: Clear old data, implement size limits

### PPM Calculation
- Division by zero: Return 0 PPM if elapsed time is 0
- Negative values: Clamp to 0 minimum
- Very large values: Cap display at 9999 PPM

### Pause State
- Pause during game over: Ignore pause requests
- Multiple pause toggles: Debounce to prevent rapid state changes
- Pause on menu: No-op, only active during gameplay

## Testing Strategy

### Unit Testing Framework
We will use Vitest (already configured in the project) for unit testing. Unit tests will cover:

**Component Rendering:**
- Menu displays all time limit options
- GameLayout renders header/footer in all modes
- Life icons render correctly at game start
- Game Over Screen displays final stats

**State Management:**
- Store actions update state correctly
- Persistence saves and loads data
- PPM calculation function accuracy
- Timer initialization from settings

**Edge Cases:**
- Zero elapsed time PPM calculation
- Missing localStorage data handling
- All lives depleted triggers game over
- Timer at exactly 0 triggers game over

**Integration Points:**
- Menu to GameLayout state handoff
- GameLayout to GameOverScreen transition
- Store to localStorage synchronization

### Property-Based Testing Framework
We will use `fast-check` for property-based testing in TypeScript/React. Each property-based test will:
- Run a minimum of 100 iterations
- Use appropriate generators for test data
- Be tagged with the corresponding correctness property from this design document

**Property Test Coverage:**

1. **Time Limit Persistence (Property 1)**
   - Generate: random game modes, random time limits
   - Test: persist → reload → verify match

2. **Timer Initialization (Property 2)**
   - Generate: random game modes, random time limits
   - Test: set limit → start game → verify timer

3. **PPM Calculation (Property 4)**
   - Generate: random problems solved (0-1000), random elapsed seconds (1-7200)
   - Test: calculate → verify formula

4. **High Score Updates (Property 5)**
   - Generate: random game modes, random current/new PPM values
   - Test: new > old → verify update, new ≤ old → verify no change

5. **Pause Timer Behavior (Property 25)**
   - Generate: random timer values
   - Test: pause → wait → verify no change

6. **Unpause Resume (Property 26)**
   - Generate: random timer values
   - Test: pause → unpause → verify continues from same value

7. **Animation Cleanup (Property 13)**
   - Generate: random point values
   - Test: trigger animation → wait duration → verify DOM cleanup

**Test Utilities:**
- Mock localStorage for persistence tests
- Mock timers for animation and countdown tests
- Render helpers for component testing
- State snapshot utilities for verification

### Test Execution Strategy
1. Run unit tests first to validate individual components
2. Run property tests to verify universal behaviors
3. Use unit tests for specific examples and edge cases
4. Use property tests for general correctness across inputs
5. Both test types are complementary and essential for comprehensive coverage

