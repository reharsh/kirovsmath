# Implementation Plan

- [x] 1. Update game store with new state and persistence
  - Add new state properties: lives, timeLimit, timeLimitSettings, highScores, isPaused, startTime, problemsSolved
  - Implement new actions: loseLife, resetLives, setTimeLimit, updateHighScore, togglePause, incrementProblemsSolved
  - Update persistence layer to save/load timeLimitSettings and highScores per mode
  - Modify startGame action to initialize timer from timeLimit and reset lives
  - Update endGame action to calculate and save PPM high score
  - _Requirements: 1.2, 1.3, 2.1, 2.2, 6.1, 8.1_

- [ ]* 1.1 Write property test for time limit persistence
  - **Property 1: Time limit persistence**
  - **Validates: Requirements 1.2**

- [ ]* 1.2 Write property test for PPM calculation
  - **Property 4: PPM calculation correctness**
  - **Validates: Requirements 2.1**

- [ ]* 1.3 Write property test for high score updates
  - **Property 5: High score updates when exceeded**
  - **Validates: Requirements 2.2**

- [x] 2. Create time limit selector component for Menu
  - Create TimeLimitSelector component with 4 options (15s, 30s, 1m, 2m)
  - Add visual styling to match cyberpunk theme
  - Integrate with game store to persist selections per mode
  - Display selected time limit with active state styling
  - _Requirements: 1.1, 1.2, 1.4_

- [ ]* 2.1 Write unit test for time limit selector rendering
  - Test that all 4 time options are displayed
  - Test that selected option shows active styling
  - _Requirements: 1.1, 1.4_

- [ ]* 2.2 Write property test for timer initialization
  - **Property 2: Timer initialization matches selection**
  - **Validates: Requirements 1.3**

- [x] 3. Create PPM display component for Menu
  - Create PPMDisplay component to show high score at bottom of mode cards
  - Format display as "X PPM" or "Math Speed: X PPM"
  - Handle default case of 0 PPM when no high score exists
  - Style to match existing card design
  - _Requirements: 2.3, 2.4_

- [ ]* 3.1 Write unit test for PPM display
  - Test display shows correct PPM value
  - Test default 0 PPM when no high score
  - _Requirements: 2.3, 2.4_

- [x] 4. Integrate time selector and PPM display into Menu
  - Add TimeLimitSelector to each game mode card
  - Add PPMDisplay to bottom of each game mode card
  - Remove hardcoded "Total Deaths" and "High Score" from header stats
  - Update onSelectMode to pass selected time limit to game
  - _Requirements: 1.1, 1.4, 2.3_

- [x] 5. Create lives display component
  - Create LivesDisplay component with 3 Kiro icon slots
  - Implement shake animation using CSS keyframes
  - Implement explode transition (fade to explode.png then remove)
  - Add state management for individual life icon states (active, shaking, exploding, gone)
  - Position icons in header between menu button and score
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ]* 5.1 Write unit test for lives display
  - Test 3 icons render at game start
  - Test icon removal after explosion
  - _Requirements: 6.1, 6.4_

- [ ]* 5.2 Write property test for shake animation trigger
  - **Property 18: Incorrect answer triggers shake**
  - **Validates: Requirements 6.2**

- [x] 6. Create floating score animation component
  - Create FloatingScoreAnimation component
  - Implement upward movement with fade out using framer-motion
  - Position near score display
  - Auto-cleanup after animation completes (1000ms)
  - Accept points value as prop and display with "+" prefix
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ]* 6.1 Write property test for animation cleanup
  - **Property 13: Animation cleanup**
  - **Validates: Requirements 4.4**

- [ ]* 6.2 Write unit test for floating animation
  - Test animation displays correct format (+points)
  - Test animation positioned near score
  - _Requirements: 4.1, 4.2_

- [x] 7. Refactor GameLayout header
  - Move "Return to Menu" button to left side as icon-only button
  - Add LivesDisplay component in center
  - Keep score display on right side
  - Ensure header is visible and doesn't overlap with game content
  - Update styling for clear visibility in all game modes
  - _Requirements: 3.1, 3.3, 7.1, 7.2, 7.3, 7.4_

- [ ]* 7.1 Write property test for header layout
  - **Property 21: Menu button on left**
  - **Property 23: Score on right**
  - **Property 24: Lives in center**
  - **Validates: Requirements 7.1, 7.3, 7.4**

- [ ]* 7.2 Write property test for header visibility
  - **Property 6: Header visibility across modes**
  - **Validates: Requirements 3.1**

- [x] 8. Refactor GameLayout footer
  - Ensure footer is visible in all game modes
  - Update styling for clear visibility
  - Ensure footer doesn't overlap with game content
  - _Requirements: 3.2, 3.3_

- [ ]* 8.1 Write property test for footer visibility
  - **Property 7: Footer visibility across modes**
  - **Validates: Requirements 3.2**

- [x] 9. Integrate floating score animation into GameLayout
  - Add state to track active floating animations
  - Trigger animation on correct answers (addScore calls)
  - Pass point value to animation component
  - Handle multiple simultaneous animations
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 10. Implement timer expiration game over
  - Update useTimer hook to call endGame when timer reaches 0
  - Ensure game over state is triggered automatically
  - Prevent timer from going negative
  - Display Game Over Screen on time expiration
  - _Requirements: 5.1, 5.2_

- [ ]* 10.1 Write property test for timer expiration
  - **Property 14: Timer expiration triggers game over**
  - **Validates: Requirements 5.1**

- [ ]* 10.2 Write unit test for game over display
  - Test Game Over Screen renders on time expiration
  - _Requirements: 5.2_

- [x] 11. Implement lives system in game logic
  - Connect loseLife action to incorrect answer handlers in all game modes
  - Trigger shake animation on life icon when loseLife is called
  - Trigger game over when lives reach 0
  - Reset lives to 3 when starting new game
  - _Requirements: 6.2, 6.3, 6.4, 6.5_

- [ ]* 11.1 Write unit test for lives depletion game over
  - Test game over triggers when all 3 lives lost
  - _Requirements: 6.5_

- [x] 12. Implement global pause functionality
  - Remove local isPaused state from RapidFire, GridPuzzle, and Essentials
  - Use global isPaused from game store
  - Update useTimer hook to respect isPaused state
  - Prevent answer submissions when paused
  - Add pause/resume button to GameLayout (or keep in individual modes)
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ]* 12.1 Write property test for pause stops timer
  - **Property 25: Pause stops timer**
  - **Validates: Requirements 8.1, 8.2**

- [ ]* 12.2 Write property test for unpause resumes
  - **Property 26: Unpause resumes from paused value**
  - **Validates: Requirements 8.3**

- [ ]* 12.3 Write property test for pause blocks submissions
  - **Property 27: Pause blocks submissions**
  - **Validates: Requirements 8.4**

- [x] 13. Update RapidFire component
  - Remove local isPaused state, use global
  - Call incrementProblemsSolved on correct answers
  - Call loseLife on incorrect answers instead of subtractTime
  - Remove local pause UI if moved to GameLayout
  - Remove penalty time animations (replaced by lives system)
  - _Requirements: 6.2, 8.1, 8.4_

- [x] 14. Update GridPuzzle component
  - Remove local isPaused state, use global
  - Call incrementProblemsSolved on puzzle completion
  - Call loseLife on validation failures
  - Remove local pause UI if moved to GameLayout
  - _Requirements: 6.2, 8.1, 8.4_

- [x] 15. Update Essentials component
  - Remove local isPaused state, use global
  - Call incrementProblemsSolved on correct answers
  - Call loseLife on incorrect answers instead of subtractTime
  - Remove local pause UI if moved to GameLayout
  - Remove penalty time animations (replaced by lives system)
  - _Requirements: 6.2, 8.1, 8.4_

- [x] 16. Update GameOverScreen component
  - Display calculated PPM alongside final score
  - Show which game mode was played
  - Display "New High Score!" message if PPM exceeds previous high score
  - Format PPM display consistently with menu
  - _Requirements: 2.1, 5.4_

- [ ]* 16.1 Write unit test for game over stats display
  - Test final score and PPM are displayed
  - Test new high score message appears when appropriate
  - _Requirements: 5.4_

- [x] 17. Add explode.png asset handling
  - Ensure explode.png is available in public/assets
  - Implement image preloading to prevent flicker
  - Add fallback if image fails to load
  - _Requirements: 6.3_

- [x] 18. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 19. Test complete user flow
  - Test selecting time limit → starting game → playing → game over → viewing PPM
  - Test lives system: 3 incorrect answers → game over
  - Test pause functionality in all 3 game modes
  - Test high score persistence across sessions
  - Test time limit persistence across sessions
  - Verify header/footer visibility in all modes
  - Verify floating score animations on correct answers
  - _Requirements: All_

- [ ]* 19.1 Write integration tests for complete flows
  - Test full game flow from menu to game over
  - Test persistence across page reloads
  - _Requirements: All_
