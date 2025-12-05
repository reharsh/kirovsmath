# Requirements Document

## Introduction

This document specifies the functional improvements needed for the Death vs Math game to enhance gameplay mechanics, scoring systems, and user interface elements. The improvements focus on making the game more engaging through time-based challenges, persistent high scores, visual feedback systems, and proper game state management across three game modes: Essentials, Grid Lock, and Rapid Fire.

## Glossary

- **Game Mode**: One of three distinct gameplay types (Essentials, Grid Lock, or Rapid Fire)
- **PPM (Problems Per Minute)**: A performance metric calculated as the number of problems solved divided by time elapsed in minutes
- **Lives System**: A mechanism that tracks player mistakes, allowing up to 3 incorrect answers before game over
- **Time Limit**: A configurable duration for each game session (15s, 30s, 1m, or 2m)
- **Game Layout**: The container component that provides header, footer, and game area for all game modes
- **Persistence**: The ability to store and retrieve data across game sessions using browser storage
- **Floating Animation**: A visual effect that displays score changes moving upward from the score display
- **Menu Component**: The main screen where players select game modes and configure settings

## Requirements

### Requirement 1

**User Story:** As a player, I want to select a time limit for each game mode, so that I can customize the challenge duration to my preference.

#### Acceptance Criteria

1. WHEN a player views a game mode card on the Menu, THE Menu Component SHALL display time limit options (15s, 30s, 1m, 2m) for that mode
2. WHEN a player selects a time limit option, THE Menu Component SHALL persist the selection for that specific game mode
3. WHEN a player starts a game, THE Game Layout SHALL initialize the timer with the selected time limit
4. WHEN a player returns to the Menu, THE Menu Component SHALL display the previously selected time limit as the active option

### Requirement 2

**User Story:** As a player, I want to see my highest PPM score for each game mode, so that I can track my performance improvement over time.

#### Acceptance Criteria

1. WHEN a game session ends, THE Game Layout SHALL calculate the PPM as (problems solved / elapsed time in minutes)
2. WHEN the calculated PPM exceeds the stored high score for that game mode, THE Game Layout SHALL update the persisted high score
3. WHEN a player views the Menu, THE Menu Component SHALL display the high score PPM value at the bottom of each game mode card
4. WHEN no high score exists for a game mode, THE Menu Component SHALL display a default value of 0 PPM
5. WHEN the browser storage is cleared, THE Menu Component SHALL handle missing high scores gracefully

### Requirement 3

**User Story:** As a player, I want to see the game header and footer clearly in all game modes, so that I can always access game controls and view my status.

#### Acceptance Criteria

1. WHEN any game mode is active, THE Game Layout SHALL render the header with full visibility
2. WHEN any game mode is active, THE Game Layout SHALL render the footer with full visibility
3. WHEN the game content area is rendered, THE Game Layout SHALL ensure header and footer do not overlap with game content
4. WHEN the viewport size changes, THE Game Layout SHALL maintain header and footer visibility

### Requirement 4

**User Story:** As a player, I want to see a floating animation showing my score increase when I answer correctly, so that I receive immediate positive feedback.

#### Acceptance Criteria

1. WHEN a player submits a correct answer, THE Game Layout SHALL display a floating animation with the points gained prefixed by "+"
2. WHEN the floating animation starts, THE Game Layout SHALL position it near the score display
3. WHEN the floating animation plays, THE Game Layout SHALL move the animation upward while fading out
4. WHEN the floating animation completes, THE Game Layout SHALL remove the animation element from the DOM

### Requirement 5

**User Story:** As a player, I want the game to end automatically when time runs out, so that the time limit is enforced consistently.

#### Acceptance Criteria

1. WHEN the game timer reaches 00:00, THE Game Layout SHALL trigger the game over state
2. WHEN the game over state is triggered by time expiration, THE Game Layout SHALL display the Game Over Screen
3. WHEN the game over state is triggered, THE Game Layout SHALL prevent further answer submissions
4. WHEN the Game Over Screen is displayed, THE Game Layout SHALL show the final score and PPM

### Requirement 6

**User Story:** As a player, I want to see visual representations of my remaining lives, so that I know how many mistakes I can make before game over.

#### Acceptance Criteria

1. WHEN a game starts, THE Game Layout SHALL display 3 life icons in the header
2. WHEN a player submits an incorrect answer, THE Game Layout SHALL trigger a shake animation on one life icon
3. WHEN the shake animation completes, THE Game Layout SHALL display an explosion effect on that life icon
4. WHEN the explosion effect completes, THE Game Layout SHALL remove that life icon from display
5. WHEN all 3 lives are depleted, THE Game Layout SHALL trigger the game over state

### Requirement 7

**User Story:** As a player, I want the menu button positioned on the left side of the header and the score on the right, so that the interface follows standard navigation patterns.

#### Acceptance Criteria

1. WHEN the Game Layout header is rendered, THE Game Layout SHALL position the menu button on the left side
2. WHEN the Game Layout header is rendered, THE Game Layout SHALL display only a menu icon without text
3. WHEN the Game Layout header is rendered, THE Game Layout SHALL position the score display on the right side
4. WHEN the Game Layout header is rendered, THE Game Layout SHALL position the life icons between the menu button and score

### Requirement 8

**User Story:** As a player, I want the pause function to stop the timer, so that I can take breaks without losing time.

#### Acceptance Criteria

1. WHEN a player activates pause, THE Game Layout SHALL stop the timer countdown
2. WHEN the game is paused, THE Game Layout SHALL prevent timer updates
3. WHEN a player deactivates pause, THE Game Layout SHALL resume the timer countdown from the paused value
4. WHEN the game is paused, THE Game Layout SHALL prevent answer submissions
