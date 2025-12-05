# Implementation Plan

- [x] 1. Initialize project structure and dependencies
  - Create Vite + React + TypeScript project
  - Install dependencies: Tailwind CSS, Framer Motion, Zustand, Lucide React, fast-check, Vitest
  - Configure Tailwind with custom theme colors (zinc-950 background, blue-500/red-500 accents)
  - Set up Vitest configuration for unit and property-based testing
  - _Requirements: All (foundational setup)_

- [x] 2. Implement core state management with Zustand
  - Create game store with state interface (score, timer, highScore, deathCount, isPlaying, effectsEnabled, currentMode)
  - Implement actions: addScore, addTime, subtractTime, endGame, resetGame, toggleEffects
  - Add timer clamping logic to prevent negative values
  - Implement localStorage integration with safe wrappers
  - _Requirements: 4.1, 4.5, 7.1, 7.2, 7.3, 9.5_

- [x] 2.1 Write property test for timer non-negativity
  - **Property 5: Timer non-negativity**
  - **Validates: Requirements 4.5**

- [x] 2.2 Write property test for state persistence
  - **Property 14: High score persistence**
  - **Property 15: Death count increment**
  - **Property 16: Accessibility preference persistence**
  - **Validates: Requirements 7.1, 7.2, 7.3, 9.5**

- [x] 3. Create utility functions for mathematical operations
  - Implement getLCM function for least common multiple calculation
  - Implement getGCD function for greatest common divisor calculation
  - Implement getPrimeFactors function for prime factorization
  - Implement parsePrimeInput function with sorting and validation
  - _Requirements: 3.2, 3.3_

- [x] 3.1 Write property test for LCM/GCD correctness
  - **Property 9: LCM/GCD validation correctness**
  - **Validates: Requirements 3.2**

- [x] 3.2 Write property test for prime factorization order independence
  - **Property 10: Prime factorization order independence**
  - **Validates: Requirements 3.3**

- [x] 3.3 Write unit tests for math utility functions
  - Test LCM with various number pairs
  - Test GCD with various number pairs
  - Test prime factorization for primes, composites, and edge cases (1, 2)
  - Test parsePrimeInput with valid and invalid inputs

- [x] 4. Build timer system with countdown logic
  - Create useTimer custom hook with setInterval management
  - Implement countdown logic (decrease by 1 second per second)
  - Add cleanup on unmount to prevent memory leaks
  - Integrate with Zustand store for timer state
  - Trigger game over when timer reaches 0
  - _Requirements: 4.2, 4.3, 4.5, 4.6_

- [x] 4.1 Write property test for timer countdown consistency
  - **Property 4: Timer countdown consistency**
  - **Validates: Requirements 4.2**

- [x] 5. Create LifespanTimer component
  - Build timer display component with MM:SS formatting
  - Add progress bar visualization
  - Implement heartbeat animation for critical state (timer < 10s)
  - Apply sepia and contrast filters when in critical state
  - Use Framer Motion for scale animation
  - _Requirements: 4.4, 4.6, 6.1, 6.2_

- [x] 6. Implement useShake custom hook
  - Create hook that returns trigger function and shake class
  - Implement 300ms shake duration with horizontal translation
  - Check effectsEnabled state before applying shake
  - Add CSS keyframe animation for shake effect
  - _Requirements: 5.4, 6.3, 6.5_

- [x] 6.1 Write property test for accessibility mode effect suppression
  - **Property 13: Accessibility mode effect suppression**
  - **Validates: Requirements 6.5, 9.3, 9.4**

- [x] 7. Build ReaperAvatar component with mood system
  - Create component with mood prop ('neutral', 'annoyed', 'furious')
  - Implement mood mapping based on score (0-10: neutral, 11-20: annoyed, 21+: furious)
  - Add SVG icons for each mood state
  - Implement twitch animation for annoyed mood
  - Implement vibration and red flash for furious mood
  - Integrate useShake hook for correct answer reactions
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 7.1 Write property test for avatar mood mapping
  - **Property 11: Avatar mood mapping**
  - **Validates: Requirements 5.1, 5.2, 5.3**

- [x] 7.2 Write property test for correct answer shake trigger
  - **Property 12: Correct answer shake trigger**
  - **Validates: Requirements 5.4, 6.3**

- [x] 8. Create Rapid Fire mode component
  - Implement equation generation with difficulty scaling
  - Create getDifficultyParams function based on score thresholds
  - Generate random equations with operators [+, -, *, /]
  - Ensure division produces integer results only
  - Build UI with large equation display and auto-focused input
  - Handle answer submission with validation
  - Trigger score/timer updates on correct/incorrect answers
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 8.1 Write property test for equation generation validity
  - **Property 1: Equation generation validity**
  - **Validates: Requirements 1.1**

- [x] 8.2 Write property test for correct answer rewards
  - **Property 2: Correct answer rewards**
  - **Validates: Requirements 1.2, 3.4**

- [x] 8.3 Write property test for incorrect answer penalties
  - **Property 3: Incorrect answer penalties**
  - **Validates: Requirements 1.3, 3.5**

- [x] 8.4 Write unit tests for Rapid Fire mode
  - Test difficulty scaling at score thresholds (11, 21)
  - Test division equation generation (no division by zero, integer results)
  - Test answer validation logic

- [x] 9. Create static grid puzzle data
  - Design 10+ pre-validated 4x4 and 5x5 grid puzzles
  - Create puzzles.json with puzzle data structure
  - Include fixed cells, input cells, operators, and solutions
  - Ensure each puzzle has exactly one valid solution
  - Generate appropriate number tiles for each puzzle
  - _Requirements: 10.1, 10.3, 10.4_

- [x] 10. Implement Grid Puzzle mode component
  - Create GridCell component for individual cells
  - Build grid layout renderer from puzzle data
  - Implement tile selection and placement logic
  - Add click handlers for tile → cell interaction
  - Ensure fixed cells are immutable
  - Display available number tiles at bottom
  - _Requirements: 2.1, 2.2, 10.2_

- [x] 10.1 Write property test for grid tile placement
  - **Property 6: Grid tile placement**
  - **Validates: Requirements 2.2**

- [x] 10.2 Write property test for grid puzzle immutability
  - **Property 19: Grid puzzle immutability**
  - **Validates: Requirements 10.2**

- [x] 10.3 Write property test for grid tile sufficiency
  - **Property 20: Grid tile sufficiency**
  - **Validates: Requirements 10.4**

- [x] 11. Implement grid validation logic
  - Create evaluateExpression function with operator precedence
  - Implement validateRow function for horizontal equations
  - Implement validateColumn function for vertical equations
  - Add validation trigger on every tile placement
  - Apply red border to invalid rows/columns
  - Detect grid completion and verify against solution
  - Award 50 points on successful completion
  - _Requirements: 2.3, 2.4, 2.5, 2.6, 10.5_

- [x] 11.1 Write property test for grid equation validation
  - **Property 7: Grid equation validation**
  - **Validates: Requirements 2.3, 2.4, 2.5**

- [x] 11.2 Write property test for grid completion detection
  - **Property 8: Grid completion detection**
  - **Validates: Requirements 2.6**

- [x] 11.3 Write property test for grid solution verification
  - **Property 21: Grid solution verification**
  - **Validates: Requirements 10.5**

- [x] 11.4 Write unit tests for grid validation
  - Test evaluateExpression with various equations
  - Test operator precedence (multiplication before addition)
  - Test incomplete equations (should not validate)
  - Test edge cases (division by zero handling)

- [x] 12. Create Essentials mode component
  - Implement question generation for LCM, GCD, and prime factorization
  - Create UI with centered prompt and input field
  - Add helper text for input format (e.g., "Separate factors with spaces")
  - Implement answer validation using utility functions
  - Handle correct/incorrect answers with score/timer updates
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 12.1 Write unit tests for Essentials mode
  - Test question generation for each type
  - Test answer validation for LCM questions
  - Test answer validation for GCD questions
  - Test answer validation for prime factorization with various orderings

- [x] 13. Build main menu and navigation
  - Create Menu component with mode selection buttons
  - Add buttons for Rapid Fire, Grid, and Essentials modes
  - Implement mode selection handler
  - Create return-to-menu button for active games
  - Add Framer Motion transitions between screens
  - _Requirements: 8.1, 8.2, 8.3, 8.5_

- [x] 13.1 Write property test for mode initialization
  - **Property 17: Mode initialization**
  - **Validates: Requirements 8.2**

- [x] 13.2 Write property test for menu reset behavior
  - **Property 18: Menu reset behavior**
  - **Validates: Requirements 8.4**

- [x] 14. Create GameLayout wrapper component
  - Build layout with Header, main content area, and Footer
  - Create Header with ScoreDisplay, LifespanTimer, and ReaperAvatar
  - Add Footer with contextual controls
  - Integrate useShake hook for screen-wide shake effects
  - Apply haunt effects (filters, overlays) based on game state
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 15. Implement Game Over screen
  - Create GameOverScreen component
  - Display final score and high score
  - Show death count
  - Add "Play Again" button that returns to menu
  - Add Framer Motion entrance animation
  - _Requirements: 4.3, 7.1, 7.2_

- [x] 16. Add accessibility features
  - Create SeizureWarning modal that displays on first load
  - Build Settings component with "Disable Effects" toggle
  - Persist accessibility preference to localStorage
  - Ensure all interactive elements are keyboard accessible
  - Add focus indicators with visible outlines
  - Add ARIA labels for icon-only buttons
  - Test keyboard navigation (Tab, Enter, Escape)
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 16.1 Write unit tests for accessibility features
  - Test seizure warning displays on first load only
  - Test effects toggle persists to localStorage
  - Test keyboard navigation works for all interactive elements

- [x] 17. Implement App.tsx routing and state orchestration
  - Set up main App component with mode state
  - Implement routing between menu, game modes, and game over
  - Initialize Zustand store on app load
  - Load persisted data from localStorage
  - Handle localStorage unavailable scenario with warning
  - Wire up all components and game modes
  - _Requirements: 7.4, 8.1, 8.2_

- [ ] 18. Polish UI and animations
  - Apply Tailwind styling to all components
  - Ensure consistent spacing and typography
  - Add hover states to buttons
  - Implement Framer Motion transitions for mode changes
  - Test responsive layout (mobile and desktop)
  - Verify color contrast meets WCAG AA standards
  - _Requirements: 6.1, 6.2, 8.5_

- [ ] 19. Final testing and bug fixes
  - Run all unit tests and property-based tests
  - Test full game flow: menu → play → game over → menu
  - Test all three game modes thoroughly
  - Verify timer countdown and game over trigger
  - Test localStorage persistence across page reloads
  - Test accessibility mode disables all effects
  - Test keyboard navigation
  - Fix any discovered bugs
  - _Requirements: All_

- [ ] 20. Build optimization and deployment preparation
  - Configure Vite build settings for production
  - Set up code splitting for game modes
  - Optimize bundle size (check with vite build --analyze)
  - Test production build locally
  - Verify performance targets (load time, frame rate)
  - Create README with setup and run instructions
  - _Requirements: All (deployment)_
