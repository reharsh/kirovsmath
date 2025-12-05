# Requirements Document

## Introduction

Death vs Math is a high-stakes survival math game where users compete against a "Death" avatar by solving mathematical problems to extend a countdown timer. The application features three distinct game modes (Rapid Fire arithmetic, Grid puzzles, and Number Theory challenges) with a progressively degrading "haunting" visual system that intensifies as the player's score increases or time decreases. The game is built as a React-based web application with TypeScript, Tailwind CSS, and Framer Motion.

## Glossary

- **Game System**: The Death vs Math application including all game modes, UI components, and state management
- **Player**: The user interacting with the Game System
- **Death Avatar**: A visual representation that changes mood based on game state
- **Haunt State**: The visual degradation level applied to the UI based on score and timer values
- **Timer**: A countdown mechanism that decreases over time and can be extended or penalized
- **Rapid Fire Mode**: Game mode featuring infinite arithmetic problems
- **Grid Mode**: Game mode featuring crossword-style mathematical puzzles
- **Essentials Mode**: Game mode featuring number theory challenges (LCM, GCD, prime factorization)
- **Score**: Numerical value tracking player performance
- **Critical State**: Game state when Timer falls below 10 seconds

## Requirements

### Requirement 1

**User Story:** As a player, I want to solve arithmetic problems in Rapid Fire mode, so that I can quickly test my calculation speed and extend my survival time.

#### Acceptance Criteria

1. WHEN the Player selects Rapid Fire mode, THE Game System SHALL generate a random arithmetic equation with two integers and one operator from the set [+, -, *, /]
2. WHEN the Player submits a correct answer, THE Game System SHALL increase Score by 10 points and add 5 seconds to Timer
3. WHEN the Player submits an incorrect answer, THE Game System SHALL subtract 10 seconds from Timer
4. WHEN the Player's Score reaches 11 points, THE Game System SHALL increase difficulty by expanding the integer range to values less than 50 and introducing multiplication
5. WHEN the Player's Score reaches 21 points, THE Game System SHALL introduce mixed operators and allow negative results

### Requirement 2

**User Story:** As a player, I want to solve grid-based mathematical puzzles, so that I can engage with more complex spatial reasoning challenges.

#### Acceptance Criteria

1. WHEN the Player selects Grid mode, THE Game System SHALL display a 4x4 or 5x5 grid containing fixed cells with pre-filled numbers or operators and empty input cells
2. WHEN the Player clicks a number tile and then clicks an empty grid cell, THE Game System SHALL place the selected number into that cell
3. WHEN the Player places a number, THE Game System SHALL validate all horizontal rows to ensure they evaluate correctly according to mathematical operator precedence
4. WHEN the Player places a number, THE Game System SHALL validate all vertical columns to ensure they evaluate correctly according to mathematical operator precedence
5. WHEN a row or column evaluates incorrectly, THE Game System SHALL apply a red border or visual warning indicator to that specific row or column
6. WHEN the Player completes the entire grid with all equations valid, THE Game System SHALL increase Score by 50 points

### Requirement 3

**User Story:** As a player, I want to solve number theory problems in Essentials mode, so that I can demonstrate knowledge beyond basic arithmetic.

#### Acceptance Criteria

1. WHEN the Player selects Essentials mode, THE Game System SHALL present a question requesting either LCM, GCD, or prime factorization of given numbers
2. WHEN the Player submits an answer for LCM or GCD, THE Game System SHALL validate the numeric input against the correct calculated value
3. WHEN the Player submits an answer for prime factorization, THE Game System SHALL parse the input string into numbers, sort them numerically, and compare against the sorted set of correct prime factors to ensure input order does not affect validity
4. WHEN the Player submits a correct answer in Essentials mode, THE Game System SHALL increase Score by 20 points and add 8 seconds to Timer
5. WHEN the Player submits an incorrect answer in Essentials mode, THE Game System SHALL subtract 15 seconds from Timer

### Requirement 4

**User Story:** As a player, I want a countdown timer that tracks my remaining time, so that I understand the urgency and stakes of the game.

#### Acceptance Criteria

1. WHEN the game starts, THE Game System SHALL initialize Timer to 30 seconds
2. WHILE the game is active, THE Game System SHALL decrease Timer by 1 second per elapsed second
3. WHEN Timer reaches 0 seconds, THE Game System SHALL end the game and display final Score
4. WHEN Timer is modified by correct or incorrect answers, THE Game System SHALL immediately reflect the updated value in the UI
5. WHEN the Timer calculation results in a value less than or equal to 0, THE Game System SHALL clamp the value to 0 and immediately trigger the Game Over state
6. WHEN Timer falls below 10 seconds, THE Game System SHALL enter Critical State

### Requirement 5

**User Story:** As a player, I want to see the Death Avatar react to my performance, so that I feel the psychological pressure of the game's theme.

#### Acceptance Criteria

1. WHEN Score is between 0 and 10 points, THE Game System SHALL display Death Avatar in neutral mood with a static hooded figure icon
2. WHEN Score is between 11 and 20 points, THE Game System SHALL display Death Avatar in annoyed mood with occasional twitching animation and glowing red eyes
3. WHEN Score exceeds 20 points, THE Game System SHALL display Death Avatar in furious mood with constant vibration and red background flashing
4. WHEN the Player submits a correct answer, THE Game System SHALL trigger a shake animation on the Death Avatar lasting 300 milliseconds
5. WHEN Death Avatar mood changes, THE Game System SHALL transition smoothly between visual states

### Requirement 6

**User Story:** As a player, I want the UI to visually degrade as the game progresses, so that I experience increasing tension and atmosphere.

#### Acceptance Criteria

1. WHEN Timer enters Critical State, THE Game System SHALL apply a sepia filter with value 0.5 and contrast filter with value 1.2 to the game container
2. WHEN Timer enters Critical State, THE Game System SHALL trigger a rhythmic heartbeat animation on the Timer component scaling from 1.0 to 1.1
3. WHEN the Player submits a correct answer, THE Game System SHALL trigger a screen shake effect with horizontal translation of 2 pixels for 300 milliseconds
4. WHEN Haunt State intensity increases, THE Game System SHALL increase the frequency and magnitude of visual disturbances
5. WHEN the Player enables accessibility mode, THE Game System SHALL disable all shaking, flashing, and filter effects

### Requirement 7

**User Story:** As a player, I want my high score and statistics persisted, so that I can track my progress across sessions.

#### Acceptance Criteria

1. WHEN the game ends, THE Game System SHALL save the final Score to browser localStorage if it exceeds the previous high score
2. WHEN the game ends, THE Game System SHALL increment a death count value in browser localStorage
3. WHEN the Player starts a new game, THE Game System SHALL retrieve and display the high score from localStorage
4. WHEN localStorage is unavailable, THE Game System SHALL continue functioning without persistence and display a warning
5. WHEN the Player clears browser data, THE Game System SHALL reset high score and death count to default values

### Requirement 8

**User Story:** As a player, I want to navigate between different game modes, so that I can choose the type of mathematical challenge I prefer.

#### Acceptance Criteria

1. WHEN the application loads, THE Game System SHALL display a menu with options for Rapid Fire, Grid, and Essentials modes
2. WHEN the Player selects a game mode from the menu, THE Game System SHALL initialize that mode with appropriate starting conditions
3. WHEN the Player is in an active game, THE Game System SHALL provide a way to return to the main menu
4. WHEN the Player returns to the main menu from an active game, THE Game System SHALL reset Score and Timer to initial values
5. WHEN transitioning between screens, THE Game System SHALL apply smooth animations using Framer Motion

### Requirement 9

**User Story:** As a player with photosensitive conditions, I want to disable visual effects, so that I can play the game safely.

#### Acceptance Criteria

1. WHEN the application first loads, THE Game System SHALL display a warning about flashing lights and screen shake effects
2. WHEN the Player accesses settings, THE Game System SHALL provide a toggle labeled "Disable Effects"
3. WHEN the Player enables the "Disable Effects" toggle, THE Game System SHALL prevent all screen shake animations from executing
4. WHEN the Player enables the "Disable Effects" toggle, THE Game System SHALL prevent all flashing background effects from executing
5. WHEN the Player enables the "Disable Effects" toggle, THE Game System SHALL persist this preference to localStorage for future sessions

### Requirement 10

**User Story:** As a developer, I want the Grid mode puzzles to be pre-validated, so that players never encounter unsolvable or incorrectly generated puzzles.

#### Acceptance Criteria

1. WHEN Grid mode initializes, THE Game System SHALL select a puzzle from a pre-defined collection of validated grid layouts
2. WHEN a grid layout is loaded, THE Game System SHALL ensure all fixed cells contain immutable values
3. WHEN a grid layout is loaded, THE Game System SHALL ensure at least one valid solution exists
4. WHEN Grid mode generates number tiles, THE Game System SHALL include exactly the numbers needed to complete the puzzle
5. WHEN the Player completes a grid puzzle, THE Game System SHALL verify the solution matches the pre-validated answer
