# Game Store

This directory contains the Zustand store for managing global game state.

## Usage

```typescript
import { useGameStore } from './store/gameStore';

function MyComponent() {
  // Select specific state values
  const score = useGameStore((state) => state.score);
  const timer = useGameStore((state) => state.timer);
  
  // Select actions
  const addScore = useGameStore((state) => state.addScore);
  const subtractTime = useGameStore((state) => state.subtractTime);
  
  return (
    <div>
      <p>Score: {score}</p>
      <p>Timer: {timer}s</p>
      <button onClick={() => addScore(10)}>Add 10 points</button>
    </div>
  );
}
```

## Features

- **Timer Management**: Countdown timer with automatic game over at 0
- **Score Tracking**: Current score and high score persistence
- **localStorage Integration**: Automatic persistence of high score, death count, and preferences
- **Safe localStorage**: Graceful fallback when localStorage is unavailable
- **Timer Clamping**: Timer is always clamped between 0 and MAX_TIME (300s)
- **Accessibility**: Toggle for disabling visual effects

## State

- `score`: Current game score
- `timer`: Remaining time in seconds
- `highScore`: Best score achieved (persisted)
- `deathCount`: Number of game overs (persisted)
- `isPlaying`: Whether a game is currently active
- `effectsEnabled`: Whether visual effects are enabled (persisted)
- `currentMode`: Current game mode ('menu' | 'rapid' | 'grid' | 'essentials' | 'gameover')

## Actions

- `addScore(points)`: Add points to current score
- `addTime(seconds)`: Add time to timer (clamped to MAX_TIME)
- `subtractTime(seconds)`: Subtract time from timer (triggers game over at 0)
- `endGame()`: Manually end the game
- `resetGame()`: Reset to initial state (preserves high score and death count)
- `toggleEffects()`: Toggle visual effects on/off
- `setMode(mode)`: Change current game mode
